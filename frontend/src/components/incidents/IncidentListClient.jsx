"use client";

import { useCallback, useEffect, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import { getIncidents } from "@/lib/api";

/**
 * Listado client-side de incidentes.
 *
 * Lee incidentes desde la capa `lib/api.js`, que puede resolver datos desde
 * mock data o desde Django según exista sesión/token disponible.
 */
export default function IncidentListClient({ initialIncidents }) {
  const [visibleIncidents, setVisibleIncidents] = useState(initialIncidents);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Sincroniza el listado con la capa de datos del frontend.
   */
  const syncIncidents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const incidents = await getIncidents();

      setVisibleIncidents(incidents);
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudieron cargar los incidentes.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    syncIncidents();

    window.addEventListener("opscore-incident-updated", syncIncidents);
    window.addEventListener("storage", syncIncidents);
    window.addEventListener("focus", syncIncidents);

    return () => {
      window.removeEventListener("opscore-incident-updated", syncIncidents);
      window.removeEventListener("storage", syncIncidents);
      window.removeEventListener("focus", syncIncidents);
    };
  }, [syncIncidents]);

  if (isLoading) {
    return (
      <section className="empty-state mt-8">
        <p className="text-sm">Cargando incidentes...</p>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="mt-8 rounded-md border border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] p-5">
        <p className="text-sm font-bold text-(--status-critical)">
          {errorMessage}
        </p>
      </section>
    );
  }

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