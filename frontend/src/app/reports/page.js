import ReportsClient from "@/components/reports/ReportsClient";

/**
 * Página inicial de reportes.
 *
 * La ruta queda como Server Component. La lectura autenticada de incidentes
 * ocurre dentro de ReportsClient desde el navegador usando cookies HttpOnly.
 *
 * @returns {JSX.Element} Página de reportes.
 */
export default function ReportsPage() {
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

        <ReportsClient initialIncidents={[]} />
      </section>
    </main>
  );
}