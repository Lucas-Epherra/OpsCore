import IncidentForm from "@/components/incidents/IncidentForm";

/**
 * Página para crear un nuevo incidente.
 *
 * La ruta mantiene estructura server-first. La creación real vive en
 * IncidentForm porque requiere interacción del usuario y cookies HttpOnly.
 *
 * @returns {JSX.Element} Página de creación de incidente.
 */
export default function NewIncidentPage() {
  return (
    <main className="app-page">
      <section className="page-container max-w-3xl">
        <header>
          <p className="page-eyebrow">Nuevo incidente</p>

          <h1 className="page-title">Reportar incidente</h1>

          <p className="page-description">
            Registrá una falla, accidente o desvío operativo. El reporte se
            guarda en el backend y queda disponible para seguimiento.
          </p>
        </header>

        <IncidentForm />
      </section>
    </main>
  );
}