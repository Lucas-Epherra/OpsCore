import RoleAccessGuard from "@/components/auth/RoleAccessGuard";
import IncidentForm from "@/components/incidents/IncidentForm";

/**
 * Página para crear un nuevo incidente.
 *
 * Solo operadores y administradores pueden registrar incidentes desde la UI.
 * Backend sigue siendo la fuente real de autorización.
 *
 * @returns {JSX.Element} Página de creación de incidente.
 */
export default function NewIncidentPage() {
  return (
    <main className="app-page">
      <section className="page-container max-w-3xl">
        <RoleAccessGuard
          allowedRoles={["operador", "admin"]}
          title="No podés reportar incidentes"
          description="La creación de incidentes está disponible para operadores y administradores"
        >
          <header>
            <p className="page-eyebrow">Nuevo incidente</p>

            <h1 className="page-title">Reportar incidente</h1>

            <p className="page-description">
              Registrá una falla, accidente o desvío operativo. El reporte se
              guarda en el backend y queda disponible para seguimiento.
            </p>
          </header>

          <IncidentForm />
        </RoleAccessGuard>
      </section>
    </main>
  );
}