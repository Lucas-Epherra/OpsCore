"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import { getIncidents } from "@/lib/api";
import { INCIDENT_STATUS } from "@/lib/incidentStorage";

/**
 * Dashboard cliente para métricas operativas.
 *
 * Lee incidentes desde `lib/api.js`, manteniendo el componente desacoplado
 * del origen real de datos. Actualmente esa capa puede resolver datos desde
 * mock data o desde la API Django según exista sesión autenticada.
 */
export default function DashboardClient({ initialIncidents }) {
  const [displayedIncidents, setDisplayedIncidents] =
    useState(initialIncidents);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Sincroniza los incidentes visibles mediante la capa de API del frontend.
   */
  const syncIncidentState = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const incidents = await getIncidents();

      setDisplayedIncidents(incidents);
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudieron cargar las métricas del dashboard.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Sincroniza el dashboard al montar el componente y cuando ocurren cambios
   * relevantes en la sesión, almacenamiento local o ventana.
   */
  useEffect(() => {
    syncIncidentState();

    window.addEventListener("opscore-incident-updated", syncIncidentState);
    window.addEventListener("opscore-auth-updated", syncIncidentState);
    window.addEventListener("storage", syncIncidentState);
    window.addEventListener("focus", syncIncidentState);

    return () => {
      window.removeEventListener("opscore-incident-updated", syncIncidentState);
      window.removeEventListener("opscore-auth-updated", syncIncidentState);
      window.removeEventListener("storage", syncIncidentState);
      window.removeEventListener("focus", syncIncidentState);
    };
  }, [syncIncidentState]);

  /**
   * Calcula las métricas principales del dashboard.
   */
  const metrics = useMemo(() => {
    const totalIncidents = displayedIncidents.length;

    const openIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.OPEN,
    ).length;

    const inProgressIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.IN_PROGRESS,
    ).length;

    const closedIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.CLOSED,
    ).length;

    return {
      totalIncidents,
      openIncidents,
      inProgressIncidents,
      closedIncidents,
    };
  }, [displayedIncidents]);

  /**
   * Muestra los incidentes más recientes según fecha de creación.
   */
  const latestIncidents = useMemo(() => {
    return [...displayedIncidents]
      .sort((a, b) => getSafeTimestamp(b.createdAt) - getSafeTimestamp(a.createdAt))
      .slice(0, 2);
  }, [displayedIncidents]);

  if (isLoading) {
    return (
      <section className="empty-state mt-8">
        <p className="text-sm">Cargando métricas del dashboard...</p>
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

  return (
    <>
      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <MetricCard
          label="Total"
          value={metrics.totalIncidents}
          helper="Incidentes cargados"
          tone="neutral"
        />

        <MetricCard
          label="Abiertos"
          value={metrics.openIncidents}
          helper="Requieren atención"
          tone="critical"
        />

        <MetricCard
          label="En proceso"
          value={metrics.inProgressIncidents}
          helper="Ya asignados"
          tone="progress"
        />

        <MetricCard
          label="Cerrados"
          value={metrics.closedIncidents}
          helper="Resueltos"
          tone="resolved"
        />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <h2 className="text-xl font-bold text-(--text-primary)">
            Incidentes recientes
          </h2>

          <div className="mt-4 grid gap-4">
            {latestIncidents.length > 0 ? (
              latestIncidents.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))
            ) : (
              <section className="empty-state">
                <p className="text-sm">Todavía no hay incidentes recientes.</p>
              </section>
            )}
          </div>
        </div>

        <aside className="panel p-6">
          <p className="page-eyebrow">Lectura rápida</p>

          <h2 className="text-xl font-bold text-(--text-primary)">
            Estado del MVP
          </h2>

          <p className="mt-3 text-sm leading-6 text-(--text-muted)">
            El dashboard ya consume la capa de datos centralizada. Si hay sesión
            autenticada, los reportes se consultan desde Django; si no, se
            conserva una lectura de respaldo para desarrollo.
          </p>

          <div className="mt-5 grid gap-3 text-sm text-(--text-secondary)">
            <p>• Login real conectado</p>
            <p>• Lectura de reportes vía API</p>
            <p>• Métricas calculadas desde datos sincronizados</p>
            <p>• Próximo paso: creación y acciones reales</p>
          </div>
        </aside>
      </section>
    </>
  );
}

/**
 * Card compacta para métricas del dashboard.
 *
 * Evitamos depender de colores hardcodeados de Tailwind para mantener
 * la paleta centralizada en globals.css.
 */
function MetricCard({ label, value, helper, tone = "neutral" }) {
  const toneStyles = {
    neutral:
      "border-[rgba(65,90,119,0.22)] bg-[rgba(65,90,119,0.06)] before:bg-[var(--brand-secondary)]",
    critical:
      "border-[rgba(176,42,55,0.22)] bg-[rgba(176,42,55,0.06)] before:bg-[var(--status-critical)]",
    progress:
      "border-[rgba(232,93,4,0.24)] bg-[rgba(232,93,4,0.07)] before:bg-[var(--status-progress)]",
    resolved:
      "border-[rgba(45,106,79,0.22)] bg-[rgba(45,106,79,0.07)] before:bg-[var(--status-resolved)]",
  };

  return (
    <article
      className={`relative overflow-hidden rounded-md border p-5 shadow-(--shadow-card) before:absolute before:inset-y-0 before:left-0 before:w-1 ${
        toneStyles[tone] || toneStyles.neutral
      }`}
    >
      <p className="text-sm font-medium text-(--text-muted)">{label}</p>

      <p className="mt-4 text-3xl font-black tracking-tight text-(--text-primary)">
        {value}
      </p>

      <p className="mt-3 text-sm text-(--text-secondary)">{helper}</p>
    </article>
  );
}

/**
 * Convierte una fecha a timestamp seguro para ordenar incidentes.
 */
function getSafeTimestamp(dateValue) {
  const date = new Date(dateValue);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}