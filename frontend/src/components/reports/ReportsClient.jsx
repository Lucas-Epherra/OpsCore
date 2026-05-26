"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getIncidents } from "@/lib/api";
import { INCIDENT_STATUS } from "@/constants/incidentStatus";
import AsyncState from "@/components/ui/AsyncState";

const REQUEST_STATUS = {
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
};

/**
 * Reportes cliente para análisis operativo.
 *
 * Calcula métricas derivadas desde la lista real de incidentes. La lectura
 * autenticada se ejecuta en cliente para que el navegador envíe cookies
 * HttpOnly al backend Django.
 *
 * @param {{ initialIncidents: Array }} props - Incidentes iniciales.
 * @returns {JSX.Element} Panel de reportes.
 */
export default function ReportsClient({ initialIncidents }) {
  const [displayedIncidents, setDisplayedIncidents] =
    useState(initialIncidents);
  const [requestStatus, setRequestStatus] = useState(REQUEST_STATUS.IDLE);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Sincroniza los incidentes mediante la capa de API del frontend.
   *
   * @returns {Promise<void>}
   */
  const syncIncidentState = useCallback(async () => {
    setRequestStatus(REQUEST_STATUS.LOADING);
    setErrorMessage("");

    try {
      const incidents = await getIncidents();

      setDisplayedIncidents(incidents);
      setRequestStatus(REQUEST_STATUS.SUCCESS);
    } catch (error) {
      setDisplayedIncidents([]);
      setRequestStatus(REQUEST_STATUS.ERROR);
      setErrorMessage(
        error?.message || "No se pudieron cargar los reportes operativos.",
      );
    }
  }, []);

  /**
   * Sincroniza los reportes al cargar la pantalla y cuando hay cambios.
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
   * Calcula métricas principales desde la lista sincronizada.
   */
  const metrics = useMemo(() => {
    const totalIncidents = displayedIncidents.length;

    const highPriorityIncidents = displayedIncidents.filter(
      (incident) =>
        incident.priority === "Alta" || incident.priority === "Crítica",
    ).length;

    const closedIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.CLOSED,
    ).length;

    const openIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.OPEN,
    ).length;

    const inProgressIncidents = displayedIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.IN_PROGRESS,
    ).length;

    const closureRate =
      totalIncidents > 0
        ? Math.round((closedIncidents / totalIncidents) * 100)
        : 0;

    return {
      totalIncidents,
      highPriorityIncidents,
      closedIncidents,
      openIncidents,
      inProgressIncidents,
      closureRate,
    };
  }, [displayedIncidents]);

  const incidentsByArea = useMemo(() => {
    return countByField(displayedIncidents, "area");
  }, [displayedIncidents]);

  const incidentsByType = useMemo(() => {
    return countByField(displayedIncidents, "type");
  }, [displayedIncidents]);

  if (requestStatus === REQUEST_STATUS.LOADING) {
    return (
      <AsyncState
        eyebrow="Reportes"
        title="Cargando reportes operativos"
        description="Estamos calculando métricas a partir de los incidentes reales registrados en el backend."
        variant="loading"
        isBusy
      />
    );
  }
  if (requestStatus === REQUEST_STATUS.ERROR) {
    return (
      <AsyncState
        eyebrow="Error de carga"
        title="No se pudieron cargar los reportes"
        description={errorMessage}
        variant="error"
      >
        <button
          type="button"
          className="btn-secondary w-fit"
          onClick={syncIncidentState}
        >
          Reintentar
        </button>
      </AsyncState>
    );
  }
  if (
    requestStatus === REQUEST_STATUS.SUCCESS &&
    displayedIncidents.length === 0
  ) {
    return (
      <AsyncState
        eyebrow="Sin datos"
        title="Todavía no hay reportes para analizar"
        description="Cuando existan incidentes registrados, esta pantalla mostrará métricas por estado, área, tipo y prioridad."
        variant="empty"
      />
    );
  }
  return (
    <>
      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total"
          value={metrics.totalIncidents}
          helper="Incidentes registrados"
          tone="neutral"
        />

        <MetricCard
          label="Alta prioridad"
          value={metrics.highPriorityIncidents}
          helper="Requieren atención rápida"
          tone="critical"
        />

        <MetricCard
          label="En proceso"
          value={metrics.inProgressIncidents}
          helper="Con responsable asignado"
          tone="progress"
        />

        <MetricCard
          label="Tasa de cierre"
          value={`${metrics.closureRate}%`}
          helper={`${metrics.closedIncidents} cerrados / ${metrics.openIncidents} abiertos`}
          tone="resolved"
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <InsightPanel
          title="Incidentes por área"
          description="Distribución operativa según el área afectada."
          entries={incidentsByArea}
          emptyMessage="Todavía no hay áreas para analizar."
        />

        <InsightPanel
          title="Incidentes por tipo"
          description="Patrones iniciales según el tipo de incidente reportado."
          entries={incidentsByType}
          emptyMessage="Todavía no hay tipos para analizar."
        />
      </section>
    </>
  );
}

/**
 * Card compacta para métricas del panel.
 *
 * @param {{ label: string, value: string | number, helper: string, tone?: "neutral" | "critical" | "progress" | "resolved" }} props - Props de la métrica.
 * @returns {JSX.Element} Card de métrica.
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
      className={`relative overflow-hidden rounded-md border p-5 before:absolute before:left-0 before:top-0 before:h-full before:w-1 ${toneStyles[tone]}`}
    >
      <p className="text-xs font-black uppercase tracking-[0.16em] text-(--text-muted)">
        {label}
      </p>

      <p className="mt-3 text-3xl font-black text-(--text-primary)">{value}</p>

      <p className="mt-2 text-sm leading-6 text-(--text-muted)">{helper}</p>
    </article>
  );
}

/**
 * Panel de distribución para áreas, tipos u otras agrupaciones.
 *
 * @param {{ title: string, description: string, entries: Array<{ label: string, value: number }>, emptyMessage: string }} props - Props del panel.
 * @returns {JSX.Element} Panel de insights.
 */
function InsightPanel({ title, description, entries, emptyMessage }) {
  return (
    <article className="panel p-6">
      <div>
        <p className="page-eyebrow">Lectura operativa</p>

        <h2 className="text-xl font-black text-(--text-primary)">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-(--text-muted)">
          {description}
        </p>
      </div>

      {entries.length > 0 ? (
        <ul className="mt-6 grid gap-3" aria-label={title}>
          {entries.map((entry) => (
            <li
              key={entry.label}
              className="flex items-center justify-between gap-4 rounded-md border border-(--border-muted) bg-(--surface-soft) px-4 py-3"
            >
              <span className="text-sm font-bold text-(--text-secondary)">
                {entry.label}
              </span>

              <span className="rounded-full border border-(--border-muted) bg-white px-3 py-1 text-xs font-black text-(--text-primary)">
                {entry.value}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state mt-6">
          <p className="text-sm">{emptyMessage}</p>
        </div>
      )}
    </article>
  );
}

/**
 * Agrupa incidentes por un campo específico.
 *
 * @param {Array<Record<string, unknown>>} incidents - Incidentes visibles.
 * @param {string} field - Campo usado para agrupar.
 * @returns {Array<{ label: string, value: number }>} Entradas agrupadas.
 */
function countByField(incidents, field) {
  const counter = incidents.reduce((accumulator, incident) => {
    const label = incident[field] || "Sin información";

    return {
      ...accumulator,
      [label]: (accumulator[label] || 0) + 1,
    };
  }, {});

  return Object.entries(counter)
    .map(([label, value]) => ({
      label,
      value,
    }))
    .sort((a, b) => b.value - a.value);
}
