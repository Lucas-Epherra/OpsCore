import {
  getWeeklyIncidentMetrics,
  isManagerUser,
} from "@/lib/incidentWorkflow";

/**
 * Lista compacta para rankings semanales.
 *
 * @param {{
 *   title: string,
 *   items: Array<{label: string, count: number}>,
 *   emptyLabel?: string
 * }} props - Props del componente.
 * @returns {JSX.Element} Lista de métricas agrupadas.
 */
function WeeklyRankingList({
  title,
  items,
  emptyLabel = "Sin datos disponibles",
}) {
  const visibleItems = items.slice(0, 5);

  return (
    <section className="rounded-md border border-(--border-muted) bg-(--surface) p-4">
      <h3 className="text-sm font-black text-(--text-primary)">{title}</h3>

      {visibleItems.length ? (
        <ol className="mt-3 grid gap-2">
          {visibleItems.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-4 rounded-md border border-(--border-muted) bg-(--surface-soft) px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate text-(--text-secondary)">
                {item.label}
              </span>

              <span className="shrink-0 rounded border border-(--border-soft) bg-(--surface) px-2 py-1 text-xs font-black text-(--text-primary)">
                {item.count}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm leading-6 text-(--text-muted)">
          {emptyLabel}
        </p>
      )}
    </section>
  );
}

/**
 * Muestra el resumen semanal requerido por el workflow de manager.
 *
 * Las métricas se calculan desde los incidentes ya disponibles en frontend.
 *
 * @param {{
 *   incidents: Record<string, unknown>[],
 *   user?: Record<string, unknown> | null,
 *   days?: number,
 *   className?: string
 * }} props - Props del componente.
 * @returns {JSX.Element | null} Resumen semanal.
 */
export default function WeeklyManagerSummary({
  incidents,
  user = null,
  days = 7,
  className = "",
}) {
  if (!isManagerUser(user)) {
    return null;
  }

  const metrics = getWeeklyIncidentMetrics(incidents, { days });

  return (
    <section
      aria-labelledby="weekly-manager-summary-title"
      className={`rounded-md border border-(--border-muted) bg-(--surface) p-5 shadow-(--shadow-card) ${className}`}
    >
      <div>
        <p className="page-eyebrow">Análisis semanal</p>

        <h2
          id="weekly-manager-summary-title"
          className="text-xl font-bold text-(--text-primary)"
        >
          Resumen de los últimos {metrics.days} días
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-(--text-muted)">
          Vista MVP para manager con incidentes recientes, resolución promedio y
          patrones agrupados por área, tipo y causa raíz disponible.
        </p>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
            Creados
          </dt>
          <dd className="mt-2 text-3xl font-black text-(--text-primary)">
            {metrics.totalCreated}
          </dd>
        </div>

        <div className="rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] p-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-(--status-resolved)">
            Resueltos
          </dt>
          <dd className="mt-2 text-3xl font-black text-(--text-primary)">
            {metrics.totalResolved}
          </dd>
        </div>

        <div className="rounded-md border border-[rgba(232,93,4,0.28)] bg-[rgba(232,93,4,0.08)] p-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-(--status-progress)">
            Abiertos
          </dt>
          <dd className="mt-2 text-3xl font-black text-(--text-primary)">
            {metrics.totalOpen}
          </dd>
        </div>

        <div className="rounded-md border border-[rgba(65,90,119,0.22)] bg-[rgba(65,90,119,0.06)] p-4">
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-(--brand-secondary)">
            Promedio resolución
          </dt>
          <dd className="mt-2 text-3xl font-black text-(--text-primary)">
            {metrics.averageResolutionLabel}
          </dd>
        </div>
      </dl>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <WeeklyRankingList title="Incidentes por área" items={metrics.byArea} />

        <WeeklyRankingList
          title="Incidentes por tipo"
          items={metrics.byType}
        />

        <WeeklyRankingList
          title="Causas raíz recurrentes"
          items={metrics.byRootCause}
        />
      </div>
    </section>
  );
}