"use client";

import { useEffect, useState } from "react";

import { INCIDENT_STATUS } from "@/constants/incidentStatus";
import { assignTechnicianToIncident, getAssignableUsers } from "@/lib/api";

const CLOSED_STATUS_LABEL = "Cerrado";

/**
 * Determina si el incidente está cerrado y no debe aceptar nuevas asignaciones.
 *
 * @param {string} status - Estado normalizado del incidente.
 * @returns {boolean} True si el incidente está cerrado.
 */
function isClosedIncidentStatus(status) {
  return status === CLOSED_STATUS_LABEL || status === INCIDENT_STATUS.CLOSED;
}

/**
 * Formulario para asignar un técnico responsable a un incidente.
 *
 * Conecta contra Django:
 * PATCH /api/reportes/:id/asignar/
 *
 * Este componente debe renderizarse solo cuando el rol actual tenga permiso
 * visual para asignar. La seguridad real igualmente vive en backend.
 */
export default function AssignTechnicianForm({
  incidentId,
  currentAssignedTo = "Sin asignar",
  currentStatus = INCIDENT_STATUS.OPEN,
}) {
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState("");
  const [assignedTo, setAssignedTo] = useState(currentAssignedTo);
  const [status, setStatus] = useState(currentStatus);
  const [isLoadingTechnicians, setIsLoadingTechnicians] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isClosedIncident = isClosedIncidentStatus(status);

  /**
   * Sincroniza props externas cuando cambia el incidente renderizado.
   */
  useEffect(() => {
    setAssignedTo(currentAssignedTo);
    setStatus(currentStatus);
    setSelectedTechnicianId("");
    setErrorMessage("");
    setSuccessMessage("");
  }, [currentAssignedTo, currentStatus]);

  /**
   * Carga usuarios asignables desde Django y filtra técnicos activos desde api.js.
   */
  useEffect(() => {
    if (isClosedIncident) {
      setTechnicians([]);
      return;
    }

    async function loadTechnicians() {
      setIsLoadingTechnicians(true);
      setErrorMessage("");

      try {
        const users = await getAssignableUsers();

        setTechnicians(users);
      } catch (error) {
        setTechnicians([]);
        setErrorMessage(
          error?.message || "No se pudieron cargar los técnicos asignables.",
        );
      } finally {
        setIsLoadingTechnicians(false);
      }
    }

    loadTechnicians();
  }, [isClosedIncident]);

  /**
   * Asigna el técnico seleccionado mediante API real.
   */
  async function handleSubmit(event) {
    event.preventDefault();

    if (isClosedIncident) {
      setErrorMessage(
        "No es posible asignar técnicos a un incidente cerrado.",
      );
      setSuccessMessage("");
      return;
    }

    if (!selectedTechnicianId) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const updatedIncident = await assignTechnicianToIncident(incidentId, {
        assignedUserId: selectedTechnicianId,
      });

      setAssignedTo(updatedIncident.assignedTo);
      setStatus(updatedIncident.status);
      setSelectedTechnicianId("");
      setSuccessMessage(`Reporte asignado a ${updatedIncident.assignedTo}.`);

      window.dispatchEvent(
        new CustomEvent("opscore-incident-updated", {
          detail: {
            incidentId,
          },
        }),
      );
    } catch (error) {
      setErrorMessage(error?.message || "No se pudo asignar el técnico.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const isSubmitDisabled =
    isClosedIncident ||
    !selectedTechnicianId ||
    isSubmitting ||
    isLoadingTechnicians;

  if (isClosedIncident) {
    return (
      <section className="panel p-6 md:p-8">
        <div>
          <p className="page-eyebrow">Gestión del incidente</p>

          <h2 className="text-2xl font-bold tracking-tight text-(--text-primary)">
            Asignación bloqueada
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-(--text-muted)">
            Este incidente ya está cerrado. No se pueden asignar técnicos a un
            incidente cerrado.
          </p>
        </div>

        <div className="mt-6 grid gap-4 rounded-md border border-(--border-muted) bg-(--surface-soft) p-5 md:grid-cols-2">
          <InfoBlock label="Responsable actual" value={assignedTo} />
          <InfoBlock label="Estado" value={status} />
        </div>
      </section>
    );
  }

  return (
    <section className="panel p-6 md:p-8">
      <div className="mb-6">
        <p className="page-eyebrow">Gestión del incidente</p>

        <h2 className="text-2xl font-bold tracking-tight text-(--text-primary)">
          Asignar técnico
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-(--text-muted)">
          Seleccioná un responsable técnico para iniciar la resolución del
          incidente. Esta acción mueve el caso a estado En proceso.
        </p>
      </div>

      <div className="mb-6 grid gap-4 rounded-md border border-(--border-muted) bg-(--surface-soft) p-5 md:grid-cols-2">
        <InfoBlock label="Responsable actual" value={assignedTo} />

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
            Estado
          </p>

          <p className="mt-3">
            <span className="badge badge-open">{status}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="form-group">
          <label htmlFor="technician" className="form-label">
            Técnico responsable
          </label>

          <select
            id="technician"
            value={selectedTechnicianId}
            onChange={(event) => {
              setSelectedTechnicianId(event.target.value);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            className="form-control"
            disabled={isLoadingTechnicians || isSubmitting}
          >
            <option value="">
              {isLoadingTechnicians
                ? "Cargando técnicos..."
                : "Seleccionar técnico"}
            </option>

            {technicians.map((technician) => (
              <option key={technician.id} value={technician.id}>
                {technician.name} — {technician.email}
              </option>
            ))}
          </select>
        </div>

        {errorMessage ? (
          <div
            className="rounded-md border border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] px-4 py-3 text-sm font-bold text-(--status-critical)"
            role="alert"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            className="rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] px-4 py-3 text-sm font-bold text-(--status-resolved)"
            role="status"
          >
            {successMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? "Asignando..." : "Asignar técnico"}
        </button>
      </form>
    </section>
  );
}

/**
 * Bloque informativo compacto para datos de asignación.
 */
function InfoBlock({ label, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
        {label}
      </p>

      <p className="mt-3 font-bold text-(--text-primary)">
        {value || "Sin información"}
      </p>
    </div>
  );
}