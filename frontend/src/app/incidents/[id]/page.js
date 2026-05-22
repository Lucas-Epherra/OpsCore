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
      <IncidentDetailClient incidentId={id} />
    </main>
  );
}