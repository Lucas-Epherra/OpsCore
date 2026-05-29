/**
 * Skeleton visual para el listado de incidentes.
 *
 * Evita mostrar una pantalla genérica mientras se consultan reportes reales.
 *
 * @returns {JSX.Element} Estado visual de carga para incidentes.
 */
export default function IncidentListSkeleton() {
  return (
    <section
      className="mt-8 space-y-5"
      aria-label="Cargando listado de incidentes"
      aria-busy="true"
    >
      <div className="rounded-2xl border border-(--border-muted) bg-(--surface) p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-3 h-6 w-44 animate-pulse rounded-md bg-slate-200" />
            <div className="mt-3 h-3 w-72 animate-pulse rounded-md bg-slate-200" />
          </div>

          <div className="h-11 w-36 animate-pulse rounded-xl bg-slate-200" />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-16 animate-pulse rounded-full bg-slate-200" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-slate-200" />
            </div>
          ))}
        </div>

        <div className="mt-4 h-3 w-48 animate-pulse rounded-md bg-slate-200" />
      </div>

      <div className="grid gap-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <article
            key={index}
            className="rounded-2xl border border-(--border-muted) bg-(--surface) p-5 shadow-sm"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-3">
                <div className="h-4 w-64 animate-pulse rounded-md bg-slate-200" />
                <div className="h-3 w-80 animate-pulse rounded-md bg-slate-200" />
                <div className="h-3 w-52 animate-pulse rounded-md bg-slate-200" />
              </div>

              <div className="flex gap-2">
                <div className="h-7 w-20 animate-pulse rounded-full bg-slate-200" />
                <div className="h-7 w-24 animate-pulse rounded-full bg-slate-200" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}