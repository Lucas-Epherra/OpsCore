import RoleAccessGuard from "@/components/auth/RoleAccessGuard";
import IncidentDetailClient from "@/components/incidents/IncidentDetailClient";

/**
 * Página dinámica de detalle.
 *
 * No hace fetch autenticado en servidor. El detalle se carga desde
 * IncidentDetailClient para que el navegador envíe cookies HttpOnly.
 *
 * @param {{ params: Promise<{ id: string }> | { id: string } }} props - Parámetros dinámicos.
 * @returns {Promise<JSX.Element>} Página de detalle.
 */
export default async function IncidentDetailPage({ params }) {
  const { id } = await params;

  return (
    <main className="app-page">
      <RoleAccessGuard
        allowedRoles={["tecnico", "supervisor", "manager", "admin"]}
        title="No podés ver este incidente"
        description="El detalle de incidentes está disponible para técnicos, supervisores y managers."
      >
        <IncidentDetailClient incidentId={id} />
      </RoleAccessGuard>
    </main>
  );
}