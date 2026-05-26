"use client";

import { useCallback, useEffect, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import { getIncidents } from "@/lib/api";
import AsyncState from "@/components/ui/AsyncState";

/**
 * Sincroniza incidentes reales desde Django.
 *
 * La lectura autenticada se ejecuta desde cliente para enviar cookies HttpOnly.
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
      <AsyncState
        eyebrow="Incidentes"
        title="Cargando incidentes"
        description="Estamos consultando los reportes reales desde Django."
        variant="loading"
        isBusy
      />
    );
  }

  if (errorMessage) {
    return (
      <AsyncState
        eyebrow="Error de carga"
        title="No se pudieron cargar los incidentes"
        description={errorMessage}
        variant="error"
      >
        <button
          type="button"
          className="btn-secondary w-fit"
          onClick={syncIncidents}
        >
          Reintentar
        </button>
      </AsyncState>
    );
  }

  if (visibleIncidents.length === 0) {
    return (
      <AsyncState
        eyebrow="Sin incidentes"
        title="Todavía no hay incidentes cargados"
        description="Cuando un operador registre un incidente, aparecerá en este listado para su seguimiento."
        variant="empty"
      />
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
