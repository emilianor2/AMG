import Link from "next/link";
import { getDashboardStats, getLatestScrapeSummary } from "@/lib/properties";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, latestScrape] = await Promise.all([
    getDashboardStats(),
    getLatestScrapeSummary(),
  ]);

  return (
    <div className="app-shell space-y-8">
      <section className="glass-panel rounded-[34px] p-8 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <span className="pill mb-5">Mendoza · casas en venta · monitoreo AMG</span>
            <h1 className="page-title max-w-4xl font-black">
              Un tablero simple para seguir propiedades y cambios de precio.
            </h1>
            <p className="subtle mt-6 max-w-3xl text-lg leading-8">
              AMG reúne avisos importados desde Inmoup en una vista más limpia, con filtros
              rápidos y seguimiento de precio para encontrar oportunidades sin perder tiempo.
            </p>

            <form action="/resultados" className="mt-8 grid gap-4 md:grid-cols-[1.25fr_1fr_1fr_auto]">
              <div className="filter-card">
                <label className="text-sm font-semibold" htmlFor="locality">
                  Zona o localidad
                </label>
                <input
                  id="locality"
                  name="locality"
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
                  placeholder="3"
                  className="input-shell"
                />
              </div>

              <button type="submit" className="primary-button min-h-[56px] px-7">
                Buscar
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/resultados?locality=Godoy%20Cruz" className="pill">
                Godoy Cruz
              </Link>
              <Link href="/resultados?locality=Maipu" className="pill">
                Maipu
              </Link>
              <Link href="/resultados?locality=Lujan%20de%20Cuyo" className="pill">
                Lujan de Cuyo
              </Link>
              <Link href="/resultados?mortgageReady=true" className="pill">
                Solo apto crédito
              </Link>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="metric-card rounded-[28px] bg-[var(--brand)] text-white">
              <p className="text-sm uppercase tracking-[0.18em] opacity-80">Base AMG</p>
              <p className="mt-3 text-5xl font-black">
                {stats.totalProperties.toLocaleString("es-AR")}
              </p>
              <p className="mt-2 text-sm leading-7 opacity-85">
                avisos cargados en la instancia actual.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              <div className="glass-panel metric-card rounded-[24px]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Precio promedio
                </p>
                <p className="mt-2 text-3xl font-black">
                  US$ {stats.averagePrice.toLocaleString("es-AR")}
                </p>
              </div>
              <div className="glass-panel metric-card rounded-[24px]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  Última sincronización
                </p>
                <p className="mt-2 text-xl font-bold">
                  {latestScrape?.scrapedAt
                    ? new Date(latestScrape.scrapedAt).toLocaleString("es-AR")
                    : "Sin datos"}
                </p>
                <p className="subtle mt-2 text-sm">
                  {latestScrape?.reportedTotal
                    ? `${latestScrape.reportedTotal.toLocaleString("es-AR")} resultados reportados por Inmoup`
                    : "Todavía no hay una corrida registrada."}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="stats-grid">
        <article className="glass-panel metric-card rounded-[24px]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Apto crédito
          </p>
          <p className="mt-2 text-3xl font-black">
            {stats.mortgageReadyCount.toLocaleString("es-AR")}
          </p>
        </article>

        <article className="glass-panel metric-card rounded-[24px]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Bajaron de precio
          </p>
          <p className="mt-2 text-3xl font-black">{stats.priceDrops.toLocaleString("es-AR")}</p>
        </article>

        <article className="glass-panel metric-card rounded-[24px]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Importados últimas 24h
          </p>
          <p className="mt-2 text-3xl font-black">
            {stats.latestImports.toLocaleString("es-AR")}
          </p>
        </article>

        <article className="glass-panel metric-card rounded-[24px]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Flujo
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/resultados" className="secondary-button">
              Ver resultados
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
