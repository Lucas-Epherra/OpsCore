"use client";

import { useCallback, useEffect, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import { getIncidents } from "@/lib/api";

/**
 * Listado client-side de incidentes.
 *
 * Esta capa existe porque los cambios locales del MVP se guardan en localStorage,
 * y localStorage solo está disponible en el navegador.
 *
 * La lectura queda delegada en lib/api.js para evitar que el componente dependa
 * directamente de mock data o utilidades de persistencia local.
 */
export default function IncidentListClient({ initialIncidents }) {
  const [visibleIncidents, setVisibleIncidents] = useState(initialIncidents);

  /**
   * Sincroniza el listado con la capa temporal de datos.
   *
   * En el estado actual del MVP, getIncidents combina:
   * - mock data base,
   * - incidentes creados localmente,
   * - actualizaciones guardadas en localStorage.
   */
  const syncIncidentChanges = useCallback(async () => {
    const mergedIncidents = await getIncidents();

    setVisibleIncidents(mergedIncidents);
  }, []);

  useEffect(() => {
    syncIncidentChanges();

    function handleIncidentUpdated() {
      syncIncidentChanges();
    }

    window.addEventListener("opscore-incident-updated", handleIncidentUpdated);
    window.addEventListener("storage", handleIncidentUpdated);
    window.addEventListener("focus", handleIncidentUpdated);

    return () => {
      window.removeEventListener(
        "opscore-incident-updated",
        handleIncidentUpdated,
      );
      window.removeEventListener("storage", handleIncidentUpdated);
      window.removeEventListener("focus", handleIncidentUpdated);
    };
  }, [syncIncidentChanges]);

  if (visibleIncidents.length === 0) {
    return (
      <section className="empty-state mt-8">
        <p className="text-sm">Todavía no hay incidentes cargados.</p>
      </section>
    );
  }

  return (
    <section className="mt-8 grid gap-4">
      {visibleIncidents.map((incident) => (
        <IncidentCard key={incident.id} incident={incident} />
      ))}
    </section>
  );
}