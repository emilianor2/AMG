import Link from "next/link";
import { featuredProperties } from "@/lib/mock-data";
import { getPropertyById } from "@/lib/properties";

type PropertyPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const dbProperty = await getPropertyById(id);
  const mockProperty = featuredProperties.find((item) => item.id === id) ?? featuredProperties[0];

  const property = dbProperty
      ? {
        id: dbProperty.id,
        price: dbProperty.price_display ?? "Consultar precio",
        location: dbProperty.location,
        title: dbProperty.title,
        bedrooms: dbProperty.bedrooms ?? 0,
        bathrooms: dbProperty.bathrooms ?? 0,
        garage: dbProperty.garage ?? "No informado",
        coveredM2: Number(dbProperty.covered_m2 ?? 0),
        totalM2: Number(dbProperty.total_m2 ?? 0),
        badge: dbProperty.badge ?? "Destacado",
        antiquity: dbProperty.antiquity ?? "No informada",
        mortgageReady: dbProperty.mortgage_ready ?? "No informado",
        conditionState: dbProperty.condition_state ?? "No informado",
        description:
          dbProperty.description ??
          "Descripción no disponible todavía para este aviso.",
        agency: dbProperty.agency ?? "Inmobiliaria",
        priceChangeType: dbProperty.price_change_type,
        previousPrice: dbProperty.previous_price,
        detailUrl: dbProperty.detail_url,
      }
    : {
        ...mockProperty,
        description:
          "Esta ficha se mostrará con datos reales cuando la propiedad exista en la base.",
        agency: "Aele Inmobiliaria",
        priceChangeType: null,
        previousPrice: null,
        garage: "No informado",
        antiquity: "No informada",
        mortgageReady: "No informado",
        conditionState: "No informado",
        detailUrl: null,
      };

  return (
    <div className="app-shell space-y-6">
      <section className="glass-panel rounded-[32px] p-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="property-media-frame property-media-frame--detail p-5">
            {dbProperty?.thumbnail ? (
              <>
                <img
                  src={dbProperty.thumbnail}
                  alt={property.title}
                  className="property-thumb"
                />
                <div className="property-media-overlay" />
              </>
            ) : (
              <div className="property-card-image h-full rounded-[28px]" />
            )}
            <div className="flex h-full items-end">
              <div className="rounded-full bg-white/80 px-4 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand)]">
                {dbProperty?.thumbnail ? "Imagen real disponible" : "Galería completa en V1"}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <span className="pill">{property.badge ?? "Destacado"}</span>
            <p className="text-5xl font-black tracking-tight">{property.price}</p>
            <p className="text-2xl font-semibold">{property.location}</p>
            <h1 className="text-3xl font-bold leading-tight">{property.title}</h1>
            <div className="flex flex-wrap gap-3 pt-2 text-sm font-medium text-[var(--muted)]">
              <span className="pill">{property.bedrooms} dorm.</span>
              <span className="pill">{property.bathrooms} baños</span>
              <span className="pill">{property.coveredM2} m2 cubiertos</span>
              <span className="pill">{property.totalM2} m2 totales</span>
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <button className="primary-button">Contactar</button>
              <button className="secondary-button">Guardar</button>
              {property.detailUrl ? (
                <a
                  href={property.detailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="secondary-button"
                >
                  Ver aviso original
                </a>
              ) : null}
            </div>
            {property.priceChangeType === "down" && property.previousPrice ? (
              <p className="text-sm font-semibold text-[var(--brand)]">
                Este aviso bajo de precio. Antes estaba en US${" "}
                {Math.round(property.previousPrice).toLocaleString("es-AR")}.
              </p>
            ) : null}
            {property.priceChangeType === "up" && property.previousPrice ? (
              <p className="text-sm font-semibold text-[color:#9a5a24]">
                Este aviso subio de precio. Antes estaba en US${" "}
                {Math.round(property.previousPrice).toLocaleString("es-AR")}.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <article className="glass-panel rounded-[28px] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              Descripción
            </p>
            <p className="subtle mt-4 max-w-4xl text-base leading-8">
              {property.description}
            </p>
          </article>

          <article className="glass-panel rounded-[28px] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              Datos de la propiedad
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {[
                ["ID", property.id],
                ["Tipo", "Casa"],
                ["Condición", "Venta"],
                ["Dormitorios", String(property.bedrooms)],
                ["Baños", String(property.bathrooms)],
                ["Cochera", property.garage],
                ["Superficie cubierta", `${property.coveredM2} m2`],
                ["Superficie total", `${property.totalM2} m2`],
                ["Antigüedad", property.antiquity],
                ["Estado", property.conditionState],
                ["Apto crédito", property.mortgageReady],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-[22px] border border-[var(--border)] bg-white/70 px-4 py-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
                    {label}
                  </p>
                  <p className="mt-2 text-lg font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </article>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-[28px] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              Inmobiliaria
            </p>
            <p className="mt-3 text-2xl font-bold">{property.agency}</p>
            <p className="subtle mt-2 text-sm leading-7">
              En la V1 vamos a mostrar nombre, dirección, logo y más avisos relacionados.
            </p>
          </div>
          <div className="glass-panel rounded-[28px] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
              Volver
            </p>
            <Link href="/resultados" className="secondary-button mt-4 w-full">
              Regresar a resultados
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
