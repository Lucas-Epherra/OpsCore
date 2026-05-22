import Link from "next/link";

import DashboardClient from "@/components/dashboard/DashboardClient";

/**
 * Página principal de métricas operativas.
 *
 * La ruta queda como Server Component, pero la lectura autenticada de reportes
 * ocurre dentro de DashboardClient desde el navegador, usando cookies HttpOnly.
 *
 * @returns {JSX.Element} Página de dashboard.
 */
export default function DashboardPage() {
  return (
    <main className="app-page">
      <section className="page-container">
        <header className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="page-eyebrow">Dashboard</p>

            <h1 className="page-title">Resumen operativo</h1>

            <p className="page-description">
              Vista general de incidentes reportados, estados actuales y
              seguimiento operativo del MVP.
            </p>
          </div>

          <Link href="/incidents/new" className="btn-primary w-fit">
            Nuevo incidente
          </Link>
        </header>

        <DashboardClient initialIncidents={[]} />
      </section>
    </main>
  );
}