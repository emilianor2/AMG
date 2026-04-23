import { getDashboardStats } from "@/lib/properties";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const stats = await getDashboardStats();
  const liveStats = [
    { label: "Avisos cargados", value: stats.totalProperties.toLocaleString("es-AR") },
    { label: "Precio promedio", value: `US$ ${stats.averagePrice.toLocaleString("es-AR")}` },
    { label: "Apto crédito", value: stats.mortgageReadyCount.toLocaleString("es-AR") },
    { label: "Bajas detectadas", value: stats.priceDrops.toLocaleString("es-AR") },
  ];

  return (
    <div className="app-shell space-y-6">
      <section className="glass-panel rounded-[32px] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--brand)]">
          Admin
        </p>
        <h1 className="mt-3 text-5xl font-black tracking-tight">Panel operativo V1</h1>
        <p className="subtle mt-4 max-w-3xl text-lg leading-8">
          Esta pantalla va a servir para ejecutar scrapeos, ver el estado del sistema y confirmar que la base está recibiendo avisos correctamente.
        </p>
      </section>

      <section className="stats-grid">
        {liveStats.map((stat) => (
          <article key={stat.label} className="glass-panel rounded-[24px] p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              {stat.label}
            </p>
            <p className="mt-3 text-4xl font-black tracking-tight">{stat.value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="glass-panel rounded-[28px] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
            Acciones
          </p>
          <p className="subtle mt-3 text-sm leading-7">
            En la V1 el disparo sigue siendo por script, pero este panel ya muestra el pulso real de la base.
          </p>
          <div className="mt-5 flex flex-col gap-3">
            <button className="primary-button justify-center">Ejecutar scraping manual</button>
            <button className="secondary-button justify-center">Reindexar resultados</button>
            <button className="secondary-button justify-center">Exportar CSV</button>
          </div>
        </article>

        <article className="glass-panel rounded-[28px] p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand)]">
            Estado del sistema
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {[
              `Imports últimas 24h: ${stats.latestImports.toLocaleString("es-AR")}`,
              `Precio promedio actual: US$ ${stats.averagePrice.toLocaleString("es-AR")}`,
              `Con apto crédito: ${stats.mortgageReadyCount.toLocaleString("es-AR")}`,
              `Bajas activas detectadas: ${stats.priceDrops.toLocaleString("es-AR")}`,
              "Historial de precios disponible en base",
              "Siguiente paso: acciones reales desde UI",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[22px] border border-[var(--border)] bg-white/60 px-4 py-4 font-semibold"
              >
                {item}
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
