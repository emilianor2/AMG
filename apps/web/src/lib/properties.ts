import { pool } from "@/lib/db";
import { featuredProperties } from "@/lib/mock-data";

export type PropertyRecord = {
  id: string;
  title: string;
  location: string;
  locality: string | null;
  province: string | null;
  agency: string | null;
  price_display: string | null;
  price: number | null;
  currency: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  garage: string | null;
  covered_m2: number | null;
  total_m2: number | null;
  antiquity: string | null;
  mortgage_ready: string | null;
  condition_state: string | null;
  description: string | null;
  detail_url: string | null;
  thumbnail: string | null;
  badge: string | null;
  price_change_type: string | null;
  previous_price: number | null;
};

export type PropertyFilters = {
  locality?: string;
  maxPrice?: number;
  minBedrooms?: number;
  mortgageReady?: boolean;
  order?: "recent" | "price_asc" | "price_desc" | "m2_desc";
  limit?: number;
  page?: number;
};

export type PropertyResults = {
  items: PropertyRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export async function getProperties(filters: PropertyFilters = {}): Promise<PropertyResults> {
  const limit = filters.limit ?? 24;
  const page = Math.max(1, filters.page ?? 1);
  const offset = (page - 1) * limit;

  try {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (filters.locality) {
      params.push(`%${filters.locality}%`);
      clauses.push(`locality ilike $${params.length}`);
    }

    if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
      params.push(filters.maxPrice);
      clauses.push(`price <= $${params.length}`);
    }

    if (typeof filters.minBedrooms === "number" && !Number.isNaN(filters.minBedrooms)) {
      params.push(filters.minBedrooms);
      clauses.push(`bedrooms >= $${params.length}`);
    }

    if (filters.mortgageReady) {
      clauses.push(`lower(coalesce(mortgage_ready, '')) like '%si%'`);
    }

    let orderSql = "imported_at desc, price asc nulls last";
    if (filters.order === "price_asc") {
      orderSql = "price asc nulls last, imported_at desc";
    } else if (filters.order === "price_desc") {
      orderSql = "price desc nulls last, imported_at desc";
    } else if (filters.order === "m2_desc") {
      orderSql = "covered_m2 desc nulls last, imported_at desc";
    }

    const whereSql = clauses.length > 0 ? `where ${clauses.join(" and ")}` : "";
    const countResult = await pool.query<{ total: string }>(
      `
        select count(*)::text as total
        from properties
        ${whereSql}
      `,
      params,
    );

    const total = Number(countResult.rows[0]?.total ?? 0);

    params.push(limit);
    params.push(offset);

    const result = await pool.query<PropertyRecord>(
      `
        select
          id,
          title,
          location,
          locality,
          province,
          agency,
          price_display,
          price,
          currency,
          bedrooms,
          bathrooms,
          garage,
          covered_m2,
          total_m2,
          antiquity,
          mortgage_ready,
          condition_state,
          description,
          detail_url,
          thumbnail,
          badge,
          price_change_type,
          previous_price
        from properties
        ${whereSql}
        order by ${orderSql}
        limit $${params.length - 1}
        offset $${params.length}
      `,
      params,
    );

    return {
      items: result.rows,
      total,
      page,
      pageSize: limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  } catch {
    // Fallback a datos mock cuando la base todavía no está lista.
  }

  const items = featuredProperties.map((property) => ({
    id: property.id,
    title: property.title,
    location: property.location,
    locality: property.location.split(",")[0] ?? null,
    province: "Mendoza",
    agency: "Demo",
    price_display: property.price,
    price: Number(property.price.replace(/\D/g, "")) || null,
    currency: "USD",
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    garage: null,
    covered_m2: property.coveredM2,
    total_m2: property.totalM2,
    antiquity: null,
    mortgage_ready: null,
    condition_state: null,
    description: "Dato mock de ejemplo hasta conectar la base real.",
    detail_url: null,
    thumbnail: null,
    badge: property.badge ?? "Destacado",
    price_change_type: null,
    previous_price: null,
  }));

  return {
    items,
    total: items.length,
    page: 1,
    pageSize: items.length,
    totalPages: 1,
  };
}

export async function getPropertyById(id: string): Promise<PropertyRecord | null> {
  try {
    const result = await pool.query<PropertyRecord>(
      `
        select
          id,
          title,
          location,
          locality,
          province,
          agency,
          price_display,
          price,
          currency,
          bedrooms,
          bathrooms,
          garage,
          covered_m2,
          total_m2,
          antiquity,
          mortgage_ready,
          condition_state,
          description,
          detail_url,
          thumbnail,
          badge,
          price_change_type,
          previous_price
        from properties
        where id = $1
        limit 1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export type DashboardStats = {
  totalProperties: number;
  averagePrice: number;
  mortgageReadyCount: number;
  priceDrops: number;
  latestImports: number;
};

export type LatestScrapeSummary = {
  sourceLabel: string | null;
  reportedTotal: number | null;
  importedCount: number;
  scrapedAt: string | null;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const result = await pool.query<DashboardStats>(
      `
        select
          count(*)::int as "totalProperties",
          coalesce(round(avg(price))::int, 0) as "averagePrice",
          count(*) filter (where lower(coalesce(mortgage_ready, '')) like '%si%')::int as "mortgageReadyCount",
          count(*) filter (where price_change_type = 'down')::int as "priceDrops",
          count(*) filter (where imported_at >= now() - interval '24 hours')::int as "latestImports"
        from properties
      `
    );

    return result.rows[0] ?? {
      totalProperties: 0,
      averagePrice: 0,
      mortgageReadyCount: 0,
      priceDrops: 0,
      latestImports: 0,
    };
  } catch {
    return {
      totalProperties: 0,
      averagePrice: 0,
      mortgageReadyCount: 0,
      priceDrops: 0,
      latestImports: 0,
    };
  }
}

export async function getLatestScrapeSummary(): Promise<LatestScrapeSummary | null> {
  try {
    const result = await pool.query<LatestScrapeSummary>(
      `
        select
          source_label as "sourceLabel",
          reported_total as "reportedTotal",
          imported_count as "importedCount",
          scraped_at as "scrapedAt"
        from scrape_runs
        order by created_at desc
        limit 1
      `,
    );

    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}
