import RoleAccessGuard from "@/components/auth/RoleAccessGuard";
import ReportsClient from "@/components/reports/ReportsClient";

/**
 * Página inicial de reportes.
 *
 * Los reportes están disponibles para roles de supervisión, gestión y
 * administración. Backend mantiene la autorización real.
 *
 * @returns {JSX.Element} Página de reportes.
 */
export default function ReportsPage() {
  return (
    <main className="app-page">
      <section className="page-container">
        <RoleAccessGuard
          allowedRoles={["supervisor", "manager", "admin"]}
          title="No podés acceder a reportes"
          description="La sección de reportes está disponible para supervisores, managers y administradores"
        >
          <header>
            <p className="page-eyebrow">Reportes</p>

            <h1 className="page-title">Análisis operativo</h1>

            <p className="page-description">
              Primer panel para detectar patrones, prioridades y áreas críticas
              dentro de los incidentes registrados.
            </p>
          </header>

          <ReportsClient initialIncidents={[]} />
        </RoleAccessGuard>
      </section>
    </main>
  );
}