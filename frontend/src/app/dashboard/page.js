import RoleAccessGuard from "@/components/auth/RoleAccessGuard";
import DashboardClient from "@/components/dashboard/DashboardClient";

/**
 * Página principal de métricas operativas.
 *
 * Disponible para técnicos, supervisores y managers.
 * Operador queda restringido al formulario de reporte.
 *
 * @returns {JSX.Element} Página de dashboard.
 */
export default function DashboardPage() {
  return (
    <main className="app-page">
      <section className="page-container">
        <RoleAccessGuard
          allowedRoles={["tecnico", "supervisor", "manager", "admin"]}
          title="No podés acceder al dashboard"
          description="El dashboard está disponible para técnicos, supervisores y managers."
        >
          <header>
            <p className="page-eyebrow">Dashboard</p>

            <h1 className="page-title">Resumen operativo</h1>

            <p className="page-description">
              Vista general de incidentes reportados, estados actuales y
              seguimiento operativo del MVP.
            </p>
          </header>

          <DashboardClient initialIncidents={[]} />
        </RoleAccessGuard>
      </section>
    </main>
  );
}