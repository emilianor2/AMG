import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Client } from "pg";

const databaseUrl = process.env.DATABASE_URL ?? "postgres://amg:amg@localhost:5432/amg";
const inputPath =
  process.argv[2] ??
  path.resolve(process.cwd(), "../..", "outputs/inmoup_scraper/casas_venta_mendoza.json");

if (!fs.existsSync(inputPath)) {
  console.error(`No encontré el archivo de entrada: ${inputPath}`);
  process.exit(1);
}

const payload = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const properties = payload.properties ?? [];
const metadata = payload.metadata ?? {};

const client = new Client({ connectionString: databaseUrl });

function inferBadge(property) {
  const flags = [
    ["mortgage_ready", "Apto credito"],
    ["garage", "Cochera"],
  ];

  for (const [key, label] of flags) {
    const value = String(property[key] ?? "").toLowerCase();
    if (value.includes("si") || value.includes("garage") || value.includes("cochera")) {
      return label;
    }
  }

  const description = String(property.description ?? "").toLowerCase();
  if (description.includes("piscina") || description.includes("pileta")) {
    return "Piscina";
  }
  if (description.includes("permuta")) {
    return "Permuta";
  }
  return "Destacado";
}

try {
  await client.connect();

  for (const property of properties) {
    const propertyId = String(property.property_id);
    const existingResult = await client.query(
      `
        select id, price, currency
        from properties
        where id = $1
        limit 1
      `,
      [propertyId],
    );

    const existing = existingResult.rows[0] ?? null;
    const existingPrice =
      existing?.price === null || existing?.price === undefined
        ? null
        : Number(existing.price);
    const incomingPrice =
      property.price === null || property.price === undefined ? null : Number(property.price);

    let changeType = null;
    if (existing && existingPrice !== null && incomingPrice !== null && existingPrice !== incomingPrice) {
      changeType = incomingPrice < existingPrice ? "down" : "up";

      await client.query(
        `
          insert into property_price_history (
            property_id, previous_price, new_price, currency, change_type
          ) values ($1, $2, $3, $4, $5)
        `,
        [propertyId, existingPrice, incomingPrice, property.currency, changeType],
      );
    }

    await client.query(
      `
        insert into properties (
          id, listing_id, title, location, locality, province, agency, agency_slug,
          price, currency, price_display, bedrooms, bathrooms, garage,
          covered_m2, total_m2, antiquity, mortgage_ready, condition_state,
          description, latitude, longitude, published_at, updated_at,
          detail_url, thumbnail, badge, price_change_type, previous_price, price_changed_at, raw
        ) values (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18, $19,
          $20, $21, $22, $23, $24,
          $25, $26, $27, $28, $29, $30, $31::jsonb
        )
        on conflict (id) do update set
          listing_id = excluded.listing_id,
          title = excluded.title,
          location = excluded.location,
          locality = excluded.locality,
          province = excluded.province,
          agency = excluded.agency,
          agency_slug = excluded.agency_slug,
          price = excluded.price,
          currency = excluded.currency,
          price_display = excluded.price_display,
          bedrooms = excluded.bedrooms,
          bathrooms = excluded.bathrooms,
          garage = excluded.garage,
          covered_m2 = excluded.covered_m2,
          total_m2 = excluded.total_m2,
          antiquity = excluded.antiquity,
          mortgage_ready = excluded.mortgage_ready,
          condition_state = excluded.condition_state,
          description = excluded.description,
          latitude = excluded.latitude,
          longitude = excluded.longitude,
          published_at = excluded.published_at,
          updated_at = excluded.updated_at,
          detail_url = excluded.detail_url,
          thumbnail = excluded.thumbnail,
          badge = excluded.badge,
          price_change_type = excluded.price_change_type,
          previous_price = excluded.previous_price,
          price_changed_at = excluded.price_changed_at,
          raw = excluded.raw,
          imported_at = now()
      `,
      [
        propertyId,
        property.listing_id ? String(property.listing_id) : null,
        property.title,
        property.location,
        property.locality,
        property.province,
        property.agency,
        property.agency_slug,
        property.price,
        property.currency,
        property.price_display,
        property.bedrooms,
        property.bathrooms,
        property.garage,
        property.covered_m2,
        property.total_m2,
        property.antiquity,
        property.mortgage_ready,
        property.condition_state,
        property.description,
        property.latitude,
        property.longitude,
        property.published_at,
        property.updated_at,
        property.detail_url,
        property.thumbnail,
        inferBadge(property),
        changeType,
        changeType ? existingPrice : null,
        changeType ? new Date().toISOString() : null,
        JSON.stringify(property),
      ],
    );
  }

  await client.query(
    `
      insert into scrape_runs (
        source, source_label, reported_total, imported_count, scraped_at, metadata
      ) values ($1, $2, $3, $4, $5, $6::jsonb)
    `,
    [
      payload.source ?? null,
      metadata.title ?? null,
      typeof metadata.total === "number" ? metadata.total : null,
      properties.length,
      payload.scraped_at ?? new Date().toISOString(),
      JSON.stringify(metadata),
    ],
  );

  console.log(`Importación completa: ${properties.length} avisos procesados.`);
} finally {
  await client.end();
}
