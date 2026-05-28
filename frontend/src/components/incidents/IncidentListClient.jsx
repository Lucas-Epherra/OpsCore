"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import WorkflowAlerts from "@/components/notifications/WorkflowAlerts";
import AsyncState from "@/components/ui/AsyncState";
import { useAuthSession } from "@/hooks/useAuthSession";
import { getIncidentById, getIncidents } from "@/lib/api";
import {
  filterIncidentsByRole,
  getRoleLabel,
  normalizeRole,
} from "@/lib/rolePermissions";
import {
  getIncidentResolvedDate,
  isResolvedIncident,
} from "@/lib/incidentWorkflow";

const ALL_FILTER_VALUE = "all";

const statusOptions = [
  {
    value: ALL_FILTER_VALUE,
    label: "Todos los estados",
  },
  {
    value: "Abierto",
    label: "Abiertos",
  },
  {
    value: "En proceso",
    label: "En proceso",
  },
  {
    value: "Cerrado",
    label: "Cerrados",
  },
];

const priorityOptions = [
  {
    value: ALL_FILTER_VALUE,
    label: "Todas las prioridades",
  },
  {
    value: "Baja",
    label: "Baja",
  },
  {
    value: "Media",
    label: "Media",
  },
  {
    value: "Alta",
    label: "Alta",
  },
  {
    value: "Crítica",
    label: "Crítica",
  },
];

const initialFilters = {
  status: ALL_FILTER_VALUE,
  area: ALL_FILTER_VALUE,
  priority: ALL_FILTER_VALUE,
};

/**
 * Completa datos del listado con el detalle cuando la respuesta compacta no
 * alcanza para cubrir reglas de visibilidad/alertas.
 *
 * - Técnico: necesita `asignado_a` real para filtrar por usuario.
 * - Supervisor/Admin: necesitan fecha de resolución para alertar cierres
 *   recientes sin inundar con históricos.
 *
 * @param {Record<string, unknown>[]} incidents - Incidentes del listado.
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {Promise<Record<string, unknown>[]>} Incidentes enriquecidos.
 */
async function enrichIncidentsForRoleVisibility(incidents, user) {
  const role = normalizeRole(user?.role);

  if (!["tecnico", "supervisor", "admin", "administrador"].includes(role)) {
    return incidents;
  }

  return Promise.all(
    incidents.map(async (incident) => {
      const technicianNeedsAssignmentData =
        role === "tecnico" && !incident?.assignedToId;

      const supervisorNeedsResolutionData =
        ["supervisor", "admin", "administrador"].includes(role) &&
        isResolvedIncident(incident) &&
        !getIncidentResolvedDate(incident);

      if (!technicianNeedsAssignmentData && !supervisorNeedsResolutionData) {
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
}

/**
 * Sincroniza incidentes reales desde Django.
 *
 * Aplica defensa visual por rol:
 * - Técnico: solo incidentes asignados a él por ID/email.
 * - Supervisor/Manager/Admin: incidentes visibles globales.
 *
 * Nota: la seguridad real también debe vivir en backend.
 *
 * @param {{ initialIncidents: Array }} props - Incidentes iniciales.
 * @returns {JSX.Element} Listado filtrable de incidentes.
 */
export default function IncidentListClient({ initialIncidents }) {
  const authSession = useAuthSession();

  const [incidents, setIncidents] = useState(() => {
    return sortIncidentsByNewest(initialIncidents);
  });
  const [filters, setFilters] = useState(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentUser = authSession?.user || null;

  const visibleIncidents = useMemo(() => {
    return sortIncidentsByNewest(filterIncidentsByRole(incidents, currentUser));
  }, [incidents, currentUser]);

  const areaOptions = useMemo(() => {
    const uniqueAreas = Array.from(
      new Set(
        visibleIncidents
          .map((incident) => incident.area)
          .filter((area) => Boolean(area) && area !== "Sin área"),
      ),
    ).sort((firstArea, secondArea) => firstArea.localeCompare(secondArea));

    return [
      {
        value: ALL_FILTER_VALUE,
        label: "Todas las áreas",
      },
      ...uniqueAreas.map((area) => ({
        value: area,
        label: area,
      })),
    ];
  }, [visibleIncidents]);

  const filteredIncidents = useMemo(() => {
    return visibleIncidents.filter((incident) => {
      const matchesStatus =
        filters.status === ALL_FILTER_VALUE ||
        incident.status === filters.status;

      const matchesArea =
        filters.area === ALL_FILTER_VALUE || incident.area === filters.area;

      const matchesPriority =
        filters.priority === ALL_FILTER_VALUE ||
        incident.priority === filters.priority;

      return matchesStatus && matchesArea && matchesPriority;
    });
  }, [filters, visibleIncidents]);

  const hasActiveFilters =
    filters.status !== ALL_FILTER_VALUE ||
    filters.area !== ALL_FILTER_VALUE ||
    filters.priority !== ALL_FILTER_VALUE;

  /**
   * Sincroniza el listado con la capa de datos del frontend.
   *
   * @returns {Promise<void>}
   */
  const syncIncidents = useCallback(async () => {
    if (!currentUser) {
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const loadedIncidents = await getIncidents();
      const enrichedIncidents = await enrichIncidentsForRoleVisibility(
        loadedIncidents,
        currentUser,
      );

      setIncidents(sortIncidentsByNewest(enrichedIncidents));
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudieron cargar los incidentes.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (authSession.isLoading) {
      return;
    }

    syncIncidents();

    window.addEventListener("opscore-incident-updated", syncIncidents);
    window.addEventListener("opscore-auth-updated", syncIncidents);
    window.addEventListener("storage", syncIncidents);
    window.addEventListener("focus", syncIncidents);

    return () => {
      window.removeEventListener("opscore-incident-updated", syncIncidents);
      window.removeEventListener("opscore-auth-updated", syncIncidents);
      window.removeEventListener("storage", syncIncidents);
      window.removeEventListener("focus", syncIncidents);
    };
  }, [authSession.isLoading, syncIncidents]);

  /**
   * Actualiza un filtro del listado.
   *
   * @param {React.ChangeEvent<HTMLSelectElement>} event - Evento del select.
   * @returns {void}
   */
  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  /**
   * Limpia todos los filtros activos.
   *
   * @returns {void}
   */
  function handleClearFilters() {
    setFilters(initialFilters);
  }

  if (authSession.isLoading || isLoading) {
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

  if (!currentUser) {
    return (
      <AsyncState
        eyebrow="Sesión requerida"
        title="Iniciá sesión para ver incidentes"
        description="No se encontró una sesión activa para filtrar los incidentes por rol."
        variant="empty"
      />
    );
  }

  if (visibleIncidents.length === 0) {
    return (
      <AsyncState
        eyebrow="Sin incidentes visibles"
        title="No hay incidentes disponibles para tu rol"
        description={`Tu rol actual (${getRoleLabel(
          currentUser?.role,
        )}) no tiene incidentes visibles en este momento.`}
        variant="empty"
      />
    );
  }

  return (
    <section className="mt-8 space-y-5" aria-label="Listado de incidentes">
      <WorkflowAlerts incidents={visibleIncidents} user={currentUser} />

      <div className="rounded-2xl border border-(--border-muted) bg-(--surface) p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="page-eyebrow">Filtros</p>

            <h2 className="text-lg font-black text-(--text-primary)">
              Filtrar incidentes
            </h2>

            <p className="mt-1 text-sm leading-6 text-(--text-muted)">
              Aplicá filtros por estado, área y prioridad.
            </p>
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              className="btn-secondary w-full justify-center lg:w-auto"
              onClick={handleClearFilters}
            >
              Limpiar filtros
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <FilterSelect
            id="status-filter"
            name="status"
            label="Estado"
            value={filters.status}
            onChange={handleFilterChange}
            options={statusOptions}
          />

          <FilterSelect
            id="area-filter"
            name="area"
            label="Área"
            value={filters.area}
            onChange={handleFilterChange}
            options={areaOptions}
          />

          <FilterSelect
            id="priority-filter"
            name="priority"
            label="Prioridad"
            value={filters.priority}
            onChange={handleFilterChange}
            options={priorityOptions}
          />
        </div>

        <p className="mt-4 text-sm font-medium text-(--text-muted)">
          Mostrando {filteredIncidents.length} de {visibleIncidents.length}{" "}
          incidentes visibles para tu rol.
        </p>
      </div>

      {filteredIncidents.length === 0 ? (
        <AsyncState
          eyebrow="Sin resultados"
          title="No hay incidentes para los filtros aplicados"
          description="Probá limpiar los filtros o seleccionar otros criterios."
          variant="empty"
        >
          <button
            type="button"
            className="btn-secondary w-fit"
            onClick={handleClearFilters}
          >
            Limpiar filtros
          </button>
        </AsyncState>
      ) : (
        <div className="grid gap-4">
          {filteredIncidents.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Select reutilizable para filtros del listado.
 *
 * @param {{
 *   id: string,
 *   name: string,
 *   label: string,
 *   value: string,
 *   onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void,
 *   options: Array<{ value: string, label: string }>
 * }} props - Props del filtro.
 * @returns {JSX.Element} Select accesible.
 */
function FilterSelect({ id, name, label, value, onChange, options }) {
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
      </label>

      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className="form-control"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * Ordena incidentes de más reciente a más antiguo.
 *
 * Usa `createdAt` como criterio principal y `id` numérico como fallback
 * para mantener un orden estable si la fecha no está disponible.
 *
 * @param {Array} incidents - Incidentes normalizados.
 * @returns {Array} Incidentes ordenados.
 */
function sortIncidentsByNewest(incidents) {
  return [...incidents].sort((firstIncident, secondIncident) => {
    const firstTimestamp = getIncidentCreatedTimestamp(firstIncident);
    const secondTimestamp = getIncidentCreatedTimestamp(secondIncident);

    if (secondTimestamp !== firstTimestamp) {
      return secondTimestamp - firstTimestamp;
    }

    const firstId = getIncidentNumericId(firstIncident);
    const secondId = getIncidentNumericId(secondIncident);

    if (secondId !== firstId) {
      return secondId - firstId;
    }

    return String(secondIncident.title || "").localeCompare(
      String(firstIncident.title || ""),
    );
  });
}

/**
 * Obtiene un timestamp seguro de creación para ordenar cronológicamente.
 *
 * @param {Record<string, unknown>} incident - Incidente normalizado.
 * @returns {number} Timestamp válido o 0.
 */
function getIncidentCreatedTimestamp(incident) {
  const raw = incident?.raw || {};
  const history = Array.isArray(incident?.history)
    ? incident.history
    : Array.isArray(raw?.historial)
      ? raw.historial
      : [];

  const createdHistoryEntry = history.find((entry) => {
    return String(entry?.accion || entry?.action || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
      .includes("creado");
  });

  const candidateDates = [
    incident?.createdAt,
    incident?.created_at,
    incident?.fecha_reporte,
    raw?.fecha_reporte,
    raw?.created_at,
    raw?.fecha_creacion,
    createdHistoryEntry?.fecha,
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
 * Obtiene un ID numérico seguro para desempatar el orden cronológico.
 *
 * @param {Record<string, unknown>} incident - Incidente normalizado.
 * @returns {number} ID numérico o 0.
 */
function getIncidentNumericId(incident) {
  const id = Number(incident?.id ?? incident?.raw?.id ?? 0);

  return Number.isFinite(id) ? id : 0;
}
