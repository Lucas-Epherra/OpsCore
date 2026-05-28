import RoleAccessGuard from "@/components/auth/RoleAccessGuard";
import IncidentListClient from "@/components/incidents/IncidentListClient";

/**
 * Página de listado de incidentes.
 *
 * Disponible para técnicos, supervisores, managers y admin.
 * El operador queda restringido al formulario de creación de incidentes.
 *
 * La ruta conserva estructura server-first, pero la lectura autenticada queda
 * en IncidentListClient porque las cookies HttpOnly viajan desde el navegador.
 *
 * @returns {JSX.Element} Página de incidentes.
 */
export default function IncidentsPage() {
  return (
    <main className="app-page">
      <section className="page-container">
        <RoleAccessGuard
          allowedRoles={["tecnico", "supervisor", "manager", "admin"]}
          title="No podés acceder al listado de incidentes"
          description="El listado está disponible para técnicos, supervisores y managers."
        >
          <header>
            <p className="page-eyebrow">Gestión operativa</p>

            <h1 className="page-title">Incidentes</h1>

            <p className="page-description">
              Seguimiento de fallas, prioridades, responsables y estados dentro
              del flujo operativo.
            </p>
          </header>

          <IncidentListClient initialIncidents={[]} />
        </RoleAccessGuard>
      </section>
    </main>
  );
}