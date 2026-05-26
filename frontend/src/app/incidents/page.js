import Link from "next/link";

import IncidentListClient from "@/components/incidents/IncidentListClient";

/**
 * Página de listado de incidentes.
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
        <header className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="page-eyebrow">Gestión operativa</p>

            <h1 className="page-title">Incidentes</h1>

            <p className="page-description">
              Seguimiento de fallas, prioridades, responsables y estados dentro
              del flujo operativo.
            </p>
          </div>

          <Link href="/incidents/new" className="btn-primary w-fit">
            Nuevo incidente
          </Link>
        </header>

        <IncidentListClient initialIncidents={[]} />
      </section>
    </main>
  );
}