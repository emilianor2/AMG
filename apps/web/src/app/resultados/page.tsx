import Link from "next/link";
import { getLatestScrapeSummary, getProperties } from "@/lib/properties";

export const dynamic = "force-dynamic";

type ResultsPageProps = {
  searchParams: Promise<{
    locality?: string;
    maxPrice?: string;
    minBedrooms?: string;
    mortgageReady?: string;
    order?: string;
    page?: string;
  }>;
};

export default async function ResultsPage({ searchParams }: ResultsPageProps) {
  const params = await searchParams;
  const locality = params.locality?.trim() ?? "";
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const minBedrooms = params.minBedrooms ? Number(params.minBedrooms) : undefined;
  const mortgageReady = params.mortgageReady === "true";
  const currentPage = Math.max(1, Number(params.page ?? "1") || 1);
  const order =
    params.order === "price_asc" ||
    params.order === "price_desc" ||
    params.order === "m2_desc"
      ? params.order
      : "recent";

  const propertyResults = await getProperties({
    locality: locality || undefined,
    maxPrice,
    minBedrooms,
    mortgageReady,
    order,
    page: currentPage,
  });
  const properties = propertyResults.items;
  const latestScrape = await getLatestScrapeSummary();
  const sourceReportedCount = latestScrape?.reportedTotal ?? null;
  const importedCount = latestScrape?.importedCount ?? propertyResults.total;
  const heroTitle = locality ? `Casas en ${locality}` : "Casas en venta en Mendoza";
  const visibleFrom = propertyResults.total === 0 ? 0 : (propertyResults.page - 1) * propertyResults.pageSize + 1;
  const visibleTo = Math.min(
    propertyResults.total,
    (propertyResults.page - 1) * propertyResults.pageSize + properties.length,
  );

  const buildPageHref = (page: number) => {
    const search = new URLSearchParams();
    if (locality) search.set("locality", locality);
    if (params.maxPrice) search.set("maxPrice", params.maxPrice);
    if (params.minBedrooms) search.set("minBedrooms", params.minBedrooms);
    if (mortgageReady) search.set("mortgageReady", "true");
    if (order && order !== "recent") search.set("order", order);
    if (page > 1) search.set("page", String(page));
    return `/resultados?${search.toString()}`;
  };

  return (
    <div className="app-shell space-y-6">
      <section className="glass-panel rounded-[32px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--brand)]">
          Resultados
        </p>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-5xl font-black tracking-tight">{heroTitle}</h1>
            <p className="subtle mt-3 max-w-3xl text-lg leading-8">
              Mostramos los avisos cargados en AMG a partir del último scrape. Si el portal original reporta
              más resultados, eso representa el universo total de la búsqueda, no necesariamente lo que ya
              importamos a esta instancia local.
            </p>
          </div>
          <Link href="/admin" className="secondary-button">
            Ir al panel admin
          </Link>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="glass-panel rounded-[28px] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Filtros V1
          </p>
          <form className="mt-5 space-y-4">
            <div className="filter-card">
              <label className="text-sm font-semibold" htmlFor="locality">
                Zona o localidad
              </label>
              <input
                id="locality"
                name="locality"
                defaultValue={locality}
                placeholder="Godoy Cruz"
                className="input-shell"
              />
            </div>

            <div className="filter-card">
              <label className="text-sm font-semibold" htmlFor="maxPrice">
                Precio máximo
              </label>
              <input
                id="maxPrice"
                name="maxPrice"
                type="number"
                defaultValue={params.maxPrice ?? ""}
                placeholder="150000"
                className="input-shell"
              />
            </div>

            <div className="filter-card">
              <label className="text-sm font-semibold" htmlFor="minBedrooms">
                Dormitorios mínimos
              </label>
              <input
                id="minBedrooms"
                name="minBedrooms"
                type="number"
                min="0"
                defaultValue={params.minBedrooms ?? ""}
                placeholder="3"
                className="input-shell"
              />
            </div>

            <div className="filter-card">
              <label className="text-sm font-semibold" htmlFor="order">
                Ordenar por
              </label>
              <select id="order" name="order" defaultValue={order} className="input-shell">
                <option value="recent">Más recientes</option>
                <option value="price_asc">Precio más bajo</option>
                <option value="price_desc">Precio más alto</option>
                <option value="m2_desc">Más m2 cubiertos</option>
              </select>
            </div>

            <label className="filter-card flex items-center gap-3">
              <input
                name="mortgageReady"
                type="checkbox"
                value="true"
                defaultChecked={mortgageReady}
                className="h-4 w-4"
              />
              <span className="font-semibold">Solo apto crédito</span>
            </label>

            <div className="flex flex-col gap-3">
              <button type="submit" className="primary-button justify-center">
                Aplicar filtros
              </button>
              <Link href="/resultados" className="secondary-button justify-center">
                Limpiar filtros
              </Link>
            </div>
          </form>
        </aside>

        <div className="space-y-4">
          <div className="glass-panel flex flex-col gap-3 rounded-[24px] px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                {propertyResults.total.toLocaleString("es-AR")} avisos encontrados con estos filtros
              </p>
              <p className="subtle text-sm">
                Viendo {visibleFrom.toLocaleString("es-AR")} a {visibleTo.toLocaleString("es-AR")}.
                {" "}
                Base local: {importedCount.toLocaleString("es-AR")} avisos importados
                {sourceReportedCount ? (
                  <>
                    {" "}de {sourceReportedCount.toLocaleString("es-AR")} reportados por Inmoup
                  </>
                ) : null}
                {latestScrape?.sourceLabel ? <> en {latestScrape.sourceLabel}</> : null}.
                {latestScrape?.scrapedAt ? (
                  <> Última sincronización: {new Date(latestScrape.scrapedAt).toLocaleString("es-AR")}.</>
                ) : null}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {locality ? <span className="pill">Zona: {locality}</span> : null}
              {maxPrice ? (
                <span className="pill">Hasta US$ {Math.round(maxPrice).toLocaleString("es-AR")}</span>
              ) : null}
              {minBedrooms ? <span className="pill">Min. {minBedrooms} dorm.</span> : null}
              {mortgageReady ? <span className="pill">Apto crédito</span> : null}
            </div>
          </div>
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/propiedad/${property.id}`}
              className="glass-panel block rounded-[28px] p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="grid gap-5 md:grid-cols-[280px_1fr]">
                <div className="property-media-frame">
                  {property.thumbnail ? (
                    <>
                      <img
                        src={property.thumbnail}
                        alt={property.title}
                        className="property-thumb"
                        loading="lazy"
                      />
                      <div className="property-media-overlay" />
                    </>
                  ) : (
                    <div className="property-card-image h-full rounded-[24px]" />
                  )}
                </div>
                <div className="flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-3xl font-black tracking-tight">
                          {property.price_display ?? "Consultar precio"}
                        </p>
                        <p className="mt-1 text-lg font-semibold">{property.location}</p>
                        {property.price_change_type === "down" && property.previous_price ? (
                          <span className="status-chip status-chip--down mt-3">
                            Bajo desde US$ {Math.round(property.previous_price).toLocaleString("es-AR")}
                          </span>
                        ) : null}
                        {property.price_change_type === "up" && property.previous_price ? (
                          <span className="status-chip status-chip--up mt-3">
                            Subió desde US$ {Math.round(property.previous_price).toLocaleString("es-AR")}
                          </span>
                        ) : null}
                      </div>
                      <span className="pill">{property.badge ?? "Destacado"}</span>
                    </div>
                    <p className="mt-4 max-w-3xl text-xl font-semibold">{property.title}</p>
                    {property.agency ? (
                      <p className="subtle mt-2 text-sm">Publicado por {property.agency}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-3 text-sm font-medium text-[var(--muted)]">
                    <span className="pill">{property.bedrooms ?? "-"} dorm.</span>
                    <span className="pill">{property.bathrooms ?? "-"} baños</span>
                    <span className="pill">{property.covered_m2 ?? "-"} m2 cubiertos</span>
                    <span className="pill">{property.total_m2 ?? "-"} m2 totales</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {properties.length === 0 ? (
            <div className="glass-panel rounded-[28px] p-8 text-center">
              <p className="text-2xl font-bold">No encontramos avisos con esos filtros.</p>
              <p className="subtle mt-3">
                Prueba ampliar el rango de precio o cambiar la localidad.
              </p>
            </div>
          ) : null}
          {propertyResults.totalPages > 1 ? (
            <div className="glass-panel flex flex-wrap items-center justify-center gap-3 rounded-[24px] px-5 py-4">
              {propertyResults.page > 1 ? (
                <Link href={buildPageHref(propertyResults.page - 1)} className="secondary-button">
                  Anterior
                </Link>
              ) : null}
              <span className="pill">
                Página {propertyResults.page} de {propertyResults.totalPages}
              </span>
              {propertyResults.page < propertyResults.totalPages ? (
                <Link href={buildPageHref(propertyResults.page + 1)} className="primary-button">
                  Siguiente
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
