"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import AsyncState from "@/components/ui/AsyncState";
import { getIncidents } from "@/lib/api";

const EMPTY_LABEL = "Sin dato";

/**
 * Cliente de reportes operativos.
 *
 * Carga incidentes reales desde Django y construye una vista compacta de
 * métricas agrupadas. La sincronización ocurre por eventos reales del sistema,
 * no al recuperar foco de la pestaña, para evitar recargas completas y delays
 * innecesarios.
 *
 * @param {{ initialIncidents: Record<string, unknown>[] }} props - Props del componente.
 * @returns {JSX.Element} Vista de reportes.
 */
export default function ReportsClient({ initialIncidents }) {
  const [displayedIncidents, setDisplayedIncidents] =
    useState(initialIncidents);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Sincroniza los incidentes desde la API real.
   *
   * Si ya existen datos cargados, no se debe bloquear toda la UI durante
   * sincronizaciones secundarias.
   *
   * @returns {Promise<void>}
   */
  const syncIncidentState = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const incidents = await getIncidents();

      setDisplayedIncidents(sortIncidentsByNewest(incidents));
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudieron cargar los reportes operativos.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Sincroniza reportes al montar y ante eventos reales del sistema.
   *
   * No escucha `focus`: volver a la pestaña no debe forzar una recarga completa.
   */
  useEffect(() => {
    syncIncidentState();

    window.addEventListener("opscore-incident-updated", syncIncidentState);
    window.addEventListener("opscore-auth-updated", syncIncidentState);
    window.addEventListener("storage", syncIncidentState);

    return () => {
      window.removeEventListener("opscore-incident-updated", syncIncidentState);
      window.removeEventListener("opscore-auth-updated", syncIncidentState);
      window.removeEventListener("storage", syncIncidentState);
    };
  }, [syncIncidentState]);

  const reportData = useMemo(() => {
    const total = displayedIncidents.length;

    const open = displayedIncidents.filter((incident) => {
      return normalizeText(incident.status) === "abierto";
    }).length;

    const inProgress = displayedIncidents.filter((incident) => {
      return normalizeText(incident.status) === "en proceso";
    }).length;

    const closed = displayedIncidents.filter((incident) => {
      return normalizeText(incident.status) === "cerrado";
    }).length;

    const critical = displayedIncidents.filter((incident) => {
      return normalizeText(incident.priority) === "critica";
    }).length;

    return {
      total,
      open,
      inProgress,
      closed,
      critical,
      byArea: countBy(displayedIncidents, (incident) => incident.area),
      byType: countBy(displayedIncidents, (incident) => incident.type),
      byPriority: countBy(displayedIncidents, (incident) => incident.priority),
      byStatus: countBy(displayedIncidents, (incident) => incident.status),
      byRootCause: countBy(displayedIncidents, (incident) => {
        return incident.rootCause || "Sin causa raíz registrada";
      }),
    };
  }, [displayedIncidents]);

  const recentIncidents = useMemo(() => {
    return sortIncidentsByNewest(displayedIncidents).slice(0, 5);
  }, [displayedIncidents]);

  const shouldShowInitialLoading =
    isLoading && displayedIncidents.length === 0;

  if (shouldShowInitialLoading) {
    return (
      <AsyncState
        eyebrow="Reportes"
        title="Cargando reportes"
        description="Estamos obteniendo los datos operativos desde el backend."
        variant="loading"
        isBusy
      />
    );
  }

  if (errorMessage && displayedIncidents.length === 0) {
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

  if (displayedIncidents.length === 0) {
    return (
      <AsyncState
        eyebrow="Sin datos"
        title="Todavía no hay incidentes para analizar"
        description="Cuando existan reportes cargados, esta sección mostrará métricas agrupadas para análisis operativo."
        variant="empty"
      />
    );
  }

  return (
    <section className="mt-8 space-y-6" aria-label="Reportes operativos">
      {errorMessage ? (
        <div
          className="rounded-md border border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] px-4 py-3 text-sm font-bold text-(--status-critical)"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      <section className="grid gap-4 md:grid-cols-5">
        <ReportMetricCard
          label="Total"
          value={reportData.total}
          helper="Incidentes registrados"
          tone="neutral"
        />

        <ReportMetricCard
          label="Abiertos"
          value={reportData.open}
          helper="Requieren revisión"
          tone="critical"
        />

        <ReportMetricCard
          label="En proceso"
          value={reportData.inProgress}
          helper="Ya asignados"
          tone="progress"
        />

        <ReportMetricCard
          label="Cerrados"
          value={reportData.closed}
          helper="Resueltos"
          tone="resolved"
        />

        <ReportMetricCard
          label="Críticos"
          value={reportData.critical}
          helper="Prioridad alta"
          tone="critical"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <ReportGroup title="Incidentes por área" items={reportData.byArea} />
        <ReportGroup title="Incidentes por tipo" items={reportData.byType} />
        <ReportGroup
          title="Incidentes por prioridad"
          items={reportData.byPriority}
        />
        <ReportGroup title="Incidentes por estado" items={reportData.byStatus} />
        <ReportGroup
          title="Causas raíz"
          items={reportData.byRootCause}
          emptyMessage="Sin causa raíz registrada"
        />

        <article className="rounded-2xl border border-(--border-muted) bg-(--surface) p-5 shadow-sm">
          <p className="page-eyebrow">Recientes</p>

          <h2 className="text-lg font-black text-(--text-primary)">
            Últimos incidentes
          </h2>

          <ul className="mt-4 grid gap-3">
            {recentIncidents.map((incident) => (
              <li
                key={incident.id}
                className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-4"
              >
                <p className="text-sm font-black text-(--text-primary)">
                  #{incident.id} {incident.title}
                </p>

                <p className="mt-1 text-sm text-(--text-muted)">
                  {incident.area || EMPTY_LABEL} ·{" "}
                  {incident.status || EMPTY_LABEL}
                </p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </section>
  );
}

/**
 * Card compacta para métricas de reportes.
 *
 * @param {{
 *   label: string,
 *   value: number,
 *   helper: string,
 *   tone?: "neutral" | "critical" | "progress" | "resolved"
 * }} props - Props del componente.
 * @returns {JSX.Element} Card de métrica.
 */
function ReportMetricCard({ label, value, helper, tone = "neutral" }) {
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
 * Grupo de métricas por categoría.
 *
 * @param {{
 *   title: string,
 *   items: Array<{ label: string, count: number }>,
 *   emptyMessage?: string
 * }} props - Props del grupo.
 * @returns {JSX.Element} Grupo de reporte.
 */
function ReportGroup({ title, items, emptyMessage = "Sin datos disponibles" }) {
  return (
    <article className="rounded-2xl border border-(--border-muted) bg-(--surface) p-5 shadow-sm">
      <h2 className="text-lg font-black text-(--text-primary)">{title}</h2>

      {items.length > 0 ? (
        <ul className="mt-4 grid gap-3">
          {items.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-4 rounded-md border border-(--border-muted) bg-(--surface-soft) px-4 py-3"
            >
              <span className="text-sm font-medium text-(--text-secondary)">
                {item.label}
              </span>

              <span className="rounded-md border border-(--border-muted) bg-(--surface) px-3 py-1 text-sm font-black text-(--text-primary)">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-(--text-muted)">{emptyMessage}</p>
      )}
    </article>
  );
}

/**
 * Agrupa una colección y cuenta ocurrencias por label.
 *
 * @param {Record<string, unknown>[]} records - Registros.
 * @param {(record: Record<string, unknown>) => unknown} getLabel - Selector de label.
 * @returns {Array<{ label: string, count: number }>} Conteo ordenado.
 */
function countBy(records, getLabel) {
  const counts = records.reduce((accumulator, record) => {
    const rawLabel = getLabel(record);
    const label = String(rawLabel || EMPTY_LABEL);

    accumulator[label] = (accumulator[label] || 0) + 1;

    return accumulator;
  }, {});

  return Object.entries(counts)
    .map(([label, count]) => ({
      label,
      count,
    }))
    .sort((firstItem, secondItem) => {
      if (secondItem.count !== firstItem.count) {
        return secondItem.count - firstItem.count;
      }

      return firstItem.label.localeCompare(secondItem.label);
    });
}

/**
 * Ordena incidentes de más reciente a más antiguo.
 *
 * @param {Record<string, unknown>[]} incidents - Incidentes.
 * @returns {Record<string, unknown>[]} Incidentes ordenados.
 */
function sortIncidentsByNewest(incidents) {
  return [...incidents].sort((firstIncident, secondIncident) => {
    const firstTimestamp = getIncidentCreatedTimestamp(firstIncident);
    const secondTimestamp = getIncidentCreatedTimestamp(secondIncident);

    if (secondTimestamp !== firstTimestamp) {
      return secondTimestamp - firstTimestamp;
    }

    const firstId = Number(firstIncident.id || 0);
    const secondId = Number(secondIncident.id || 0);

    return secondId - firstId;
  });
}

/**
 * Obtiene timestamp seguro de creación.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {number} Timestamp o 0.
 */
function getIncidentCreatedTimestamp(incident) {
  const raw = incident?.raw || {};

  const candidateDates = [
    incident?.createdAt,
    incident?.fecha_reporte,
    raw?.fecha_reporte,
    raw?.created_at,
    raw?.fecha_creacion,
  ];

  for (const candidateDate of candidateDates) {
    const timestamp = new Date(candidateDate || 0).getTime();

    if (Number.isFinite(timestamp) && timestamp > 0) {
      return timestamp;
    }
  }

  return 0;
}

/**
 * Normaliza texto para comparaciones simples.
 *
 * @param {unknown} value - Valor a normalizar.
 * @returns {string} Texto normalizado.
 */
function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}