"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import WorkflowAlerts from "@/components/notifications/WorkflowAlerts";
import WeeklyManagerSummary from "@/components/reports/WeeklyManagerSummary";
import AsyncState from "@/components/ui/AsyncState";
import { INCIDENT_STATUS } from "@/constants/incidentStatus";
import { useAuthSession } from "@/hooks/useAuthSession";
import { getIncidentById, getIncidents } from "@/lib/api";
import {
  getResolutionDurationMs,
  isResolvedIncident,
} from "@/lib/incidentWorkflow";
import { filterIncidentsByRole, getRoleLabel } from "@/lib/rolePermissions";

/**
 * Determina si un incidente cerrado necesita consultar su detalle para obtener
 * fecha/tiempo de resolución.
 *
 * El listado `/reportes/` puede venir sin `fecha_resolucion` o
 * `tiempo_resolucion`, mientras que el detalle `/reportes/:id/` sí los incluye.
 *
 * @param {Record<string, unknown>} incident - Incidente normalizado.
 * @returns {boolean} True si conviene enriquecerlo con detalle.
 */
function shouldFetchIncidentDetailForResolution(incident) {
  return Boolean(
    incident?.id &&
      isResolvedIncident(incident) &&
      getResolutionDurationMs(incident) === null,
  );
}

/**
 * Enriquece incidentes cerrados con su detalle cuando el listado no trae datos
 * suficientes para calcular el tiempo de resolución.
 *
 * Si una consulta individual falla, conserva el incidente original para no
 * romper el dashboard completo.
 *
 * @param {Record<string, unknown>[]} incidents - Incidentes del listado.
 * @returns {Promise<Record<string, unknown>[]>} Incidentes enriquecidos.
 */
async function enrichResolvedIncidentsWithDetails(incidents) {
  if (!Array.isArray(incidents) || incidents.length === 0) {
    return [];
  }

  const enrichedIncidents = await Promise.all(
    incidents.map(async (incident) => {
      if (!shouldFetchIncidentDetailForResolution(incident)) {
        return incident;
      }

      try {
        const detailedIncident = await getIncidentById(incident.id);

        return detailedIncident || incident;
      } catch {
        return incident;
      }
    }),
  );

  return enrichedIncidents;
}

/**
 * Sincroniza incidentes reales desde la capa de API.
 *
 * La API usa cookies HttpOnly para autenticar la sesión contra Django.
 *
 * @param {{ initialIncidents: Record<string, unknown>[] }} props - Props del componente.
 * @returns {JSX.Element} Dashboard operativo.
 */
export default function DashboardClient({ initialIncidents }) {
  const authSession = useAuthSession();

  const [displayedIncidents, setDisplayedIncidents] =
    useState(initialIncidents);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentUser = authSession?.user || null;

  const visibleIncidents = useMemo(() => {
    return filterIncidentsByRole(displayedIncidents, currentUser);
  }, [displayedIncidents, currentUser]);

  /**
   * Sincroniza los incidentes visibles mediante la capa de API del frontend.
   *
   * También completa datos de resolución para incidentes cerrados cuando el
   * listado viene incompleto.
   *
   * @returns {Promise<void>}
   */
  const syncIncidentState = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const incidents = await getIncidents();
      const enrichedIncidents =
        await enrichResolvedIncidentsWithDetails(incidents);

      setDisplayedIncidents(enrichedIncidents);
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
   * reales en incidentes, sesión o storage.
   *
   * No se escucha `focus` para evitar recargas completas al volver a la pestaña.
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

  /**
   * Calcula las métricas principales del dashboard según incidentes visibles
   * para el rol actual.
   */
  const metrics = useMemo(() => {
    const totalIncidents = visibleIncidents.length;

    const openIncidents = visibleIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.OPEN,
    ).length;

    const inProgressIncidents = visibleIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.IN_PROGRESS,
    ).length;

    const closedIncidents = visibleIncidents.filter(
      (incident) => incident.status === INCIDENT_STATUS.CLOSED,
    ).length;

    return {
      totalIncidents,
      openIncidents,
      inProgressIncidents,
      closedIncidents,
    };
  }, [visibleIncidents]);

  /**
   * Muestra los incidentes visibles más recientes según fecha de creación.
   */
  const latestIncidents = useMemo(() => {
    return [...visibleIncidents]
      .sort(
        (a, b) => getSafeTimestamp(b.createdAt) - getSafeTimestamp(a.createdAt),
      )
      .slice(0, 2);
  }, [visibleIncidents]);

  const shouldShowInitialLoading =
    authSession.isLoading || (isLoading && displayedIncidents.length === 0);

  if (shouldShowInitialLoading) {
    return (
      <AsyncState
        eyebrow="Dashboard"
        title="Cargando información operativa"
        description="Estamos obteniendo los incidentes reales desde el backend para actualizar las métricas del MVP."
        variant="loading"
        isBusy
      />
    );
  }

  if (errorMessage) {
    return (
      <AsyncState
        eyebrow="Error de carga"
        title="No se pudo cargar el dashboard"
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

  if (!currentUser) {
    return (
      <AsyncState
        eyebrow="Sesión requerida"
        title="Iniciá sesión para ver el dashboard"
        description="No se encontró una sesión activa para calcular métricas por rol."
        variant="empty"
      />
    );
  }

  return (
    <>
      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <MetricCard
          label="Total"
          value={metrics.totalIncidents}
          helper={`Incidentes visibles para ${getRoleLabel(currentUser?.role)}`}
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

      <WorkflowAlerts
        incidents={visibleIncidents}
        user={currentUser}
        className="mt-8"
      />

      <WeeklyManagerSummary
        incidents={visibleIncidents}
        user={currentUser}
        className="mt-8"
      />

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
              <AsyncState
                eyebrow="Sin actividad reciente"
                title="No hay incidentes visibles para tu rol"
                description="Cuando existan incidentes disponibles para tu usuario, aparecerán en este resumen operativo."
                variant="empty"
              />
            )}
          </div>
        </div>

        <aside className="panel p-6">
          <p className="page-eyebrow">Lectura rápida</p>

          <h2 className="text-xl font-bold text-(--text-primary)">
            Estado del MVP
          </h2>

          <p className="mt-3 text-sm leading-6 text-(--text-muted)">
            El dashboard consume la capa de datos centralizada, aplica
            visibilidad por rol y evita recargas completas al recuperar el foco
            de la pestaña.
          </p>

          <div className="mt-5 grid gap-3 text-sm text-(--text-secondary)">
            <p>• Login real conectado</p>
            <p>• Lectura de reportes vía API</p>
            <p>• Alertas internas MVP por rol</p>
            <p>• Tiempo de resolución calculado desde fechas disponibles</p>
            <p>• Resumen semanal para manager</p>
            <p>• Visibilidad frontend ajustada por rol</p>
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
 *
 * @param {{
 *   label: string,
 *   value: number,
 *   helper: string,
 *   tone?: "neutral" | "critical" | "progress" | "resolved"
 * }} props - Props del componente.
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
 *
 * @param {unknown} dateValue - Fecha cruda.
 * @returns {number} Timestamp válido o 0.
 */
function getSafeTimestamp(dateValue) {
  const date = new Date(dateValue);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}