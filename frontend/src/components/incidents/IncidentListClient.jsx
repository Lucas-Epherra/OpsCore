"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import IncidentCard from "@/components/incidents/IncidentCard";
import { getIncidents } from "@/lib/api";
import AsyncState from "@/components/ui/AsyncState";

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
 * Sincroniza incidentes reales desde Django.
 *
 * La lectura autenticada se ejecuta desde cliente para enviar cookies HttpOnly.
 * También expone filtros client-side por estado, área y prioridad para cubrir
 * la US-12 sin depender de nuevos endpoints backend.
 *
 * @param {{ initialIncidents: Array }} props - Incidentes iniciales.
 * @returns {JSX.Element} Listado filtrable de incidentes.
 */
export default function IncidentListClient({ initialIncidents }) {
  const [incidents, setIncidents] = useState(() => {
    return sortIncidentsByNewest(initialIncidents);
  });
  const [filters, setFilters] = useState(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const areaOptions = useMemo(() => {
    const uniqueAreas = Array.from(
      new Set(
        incidents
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
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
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
  }, [filters, incidents]);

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
    setIsLoading(true);
    setErrorMessage("");

    try {
      const loadedIncidents = await getIncidents();

      setIncidents(sortIncidentsByNewest(loadedIncidents));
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

  if (incidents.length === 0) {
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
    <section className="mt-8 space-y-5" aria-label="Listado de incidentes">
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
          Mostrando {filteredIncidents.length} de {incidents.length} incidentes.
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
    const firstDate = new Date(firstIncident.createdAt || 0).getTime();
    const secondDate = new Date(secondIncident.createdAt || 0).getTime();

    if (secondDate !== firstDate) {
      return secondDate - firstDate;
    }

    return Number(secondIncident.id) - Number(firstIncident.id);
  });
}