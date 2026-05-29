import DashboardSkeleton from "@/components/ui/DashboardSkeleton";

/**
 * Loading state del segmento dashboard.
 *
 * Se usa durante la transición de ruta de Next.js. La carga real de datos
 * también queda cubierta dentro de DashboardClient.
 *
 * @returns {JSX.Element} Skeleton del dashboard.
 */
export default function Loading() {
  return (
    <main className="app-page">
      <section className="page-container">
        <header>
          <p className="page-eyebrow">Dashboard</p>
          <h1 className="page-title">Resumen operativo</h1>
          <p className="page-description">
            Cargando información operativa del sistema.
          </p>
        </header>

        <DashboardSkeleton />
      </section>
    </main>
  );
}