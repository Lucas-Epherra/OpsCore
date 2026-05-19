import ReportsClient from "@/components/reports/ReportsClient";
import { getIncidents } from "@/lib/api";

/**
 * Página inicial de reportes.
 *
 * Esta pantalla apunta a mostrar análisis operativo:
 * prioridades, tipos de incidentes, áreas afectadas y tasa de cierre.
 *
 * La lectura inicial pasa por lib/api.js para evitar que la página dependa
 * directamente de mock data.
 */
export default async function ReportsPage() {
  const incidents = await getIncidents();

  return (
    <main className="app-page">
      <section className="page-container">
        <header>
          <p className="page-eyebrow">Reportes</p>

          <h1 className="page-title">Análisis operativo</h1>

          <p className="page-description">
            Primer panel para detectar patrones, prioridades y áreas críticas
            dentro de los incidentes registrados.
          </p>
        </header>

        <ReportsClient initialIncidents={incidents} />
      </section>
    </main>
  );
}