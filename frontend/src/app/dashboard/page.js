import Link from "next/link";

import DashboardClient from "@/components/dashboard/DashboardClient";
import { getIncidents } from "@/lib/api";

/**
 * Página principal de métricas operativas.
 *
 * Esta pantalla muestra una vista general del estado de los incidentes:
 * total, abiertos, en proceso, cerrados e incidentes recientes.
 *
 * La lectura inicial pasa por lib/api.js para evitar que la página dependa
 * directamente de mock data.
 */
export default async function DashboardPage() {
  const incidents = await getIncidents();

  return (
    <main className="app-page">
      <section className="page-container">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="page-eyebrow">Dashboard</p>

            <h1 className="page-title">Resumen operativo</h1>

            <p className="page-description">
              Vista general de incidentes reportados, estados actuales y
              seguimiento operativo del MVP.
            </p>
          </div>

          <Link
            href="/incidents/new"
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-orange-500 px-6 py-3 text-base font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200"
          >
            Nuevo incidente
          </Link>
        </header>

        <DashboardClient initialIncidents={incidents} />
      </section>
    </main>
  );
}