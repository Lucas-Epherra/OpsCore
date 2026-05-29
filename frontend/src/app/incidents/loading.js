import IncidentListSkeleton from "@/components/ui/IncidentListSkeleton";

/**
 * Loading state del segmento de incidentes.
 *
 * Se usa durante la transición de ruta de Next.js. La carga real de datos
 * también queda cubierta dentro de IncidentListClient.
 *
 * @returns {JSX.Element} Skeleton del listado.
 */
export default function Loading() {
  return (
    <main className="app-page">
      <section className="page-container">
        <header>
          <p className="page-eyebrow">Gestión operativa</p>
          <h1 className="page-title">Incidentes</h1>
          <p className="page-description">
            Cargando incidentes disponibles para tu rol.
          </p>
        </header>

        <IncidentListSkeleton />
      </section>
    </main>
  );
}