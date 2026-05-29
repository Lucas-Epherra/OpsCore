/**
 * Skeleton visual para la carga inicial del dashboard.
 *
 * Mejora la percepción de velocidad mientras el cliente consulta
 * los incidentes reales contra el backend.
 *
 * @returns {JSX.Element} Estado visual de carga para dashboard.
 */
export default function DashboardSkeleton() {
  return (
    <section
      className="mt-8 space-y-8"
      aria-label="Cargando dashboard operativo"
      aria-busy="true"
    >
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <article
            key={index}
            className="relative min-h-32 overflow-hidden rounded-2xl border border-(--border-muted) bg-(--surface) p-5 shadow-sm"
          >
            <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />
            <div className="mt-5 h-8 w-14 animate-pulse rounded-md bg-slate-200" />
            <div className="mt-4 h-3 w-28 animate-pulse rounded-full bg-slate-200" />
          </article>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="space-y-4">
          <div className="h-6 w-48 animate-pulse rounded-md bg-slate-200" />

          {Array.from({ length: 2 }).map((_, index) => (
            <article
              key={index}
              className="rounded-2xl border border-(--border-muted) bg-(--surface) p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <div className="h-4 w-56 animate-pulse rounded-md bg-slate-200" />
                  <div className="h-3 w-72 animate-pulse rounded-md bg-slate-200" />
                  <div className="h-3 w-48 animate-pulse rounded-md bg-slate-200" />
                </div>

                <div className="h-7 w-20 animate-pulse rounded-full bg-slate-200" />
              </div>
            </article>
          ))}
        </section>

        <aside className="rounded-2xl border border-(--border-muted) bg-(--surface) p-6 shadow-sm">
          <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />
          <div className="mt-4 h-6 w-40 animate-pulse rounded-md bg-slate-200" />
          <div className="mt-5 space-y-3">
            <div className="h-3 w-full animate-pulse rounded-md bg-slate-200" />
            <div className="h-3 w-11/12 animate-pulse rounded-md bg-slate-200" />
            <div className="h-3 w-9/12 animate-pulse rounded-md bg-slate-200" />
          </div>
        </aside>
      </div>
    </section>
  );
}