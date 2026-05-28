"use client";

import { useEffect, useState } from "react";

import { getRootCauses, resolveIncident } from "@/lib/api";
import { INCIDENT_STATUS } from "@/constants/incidentStatus";
import { formatDate } from "@/utils/formatDate";

const SOLUTION_MAX_LENGTH = 500;

/**
 * Formulario para cerrar un incidente.
 *
 * Conecta contra Django:
 * PATCH /api/reportes/:id/resolver/
 *
 * Este componente debe renderizarse solo cuando el rol actual tenga permiso
 * visual para resolver. La seguridad real igualmente vive en backend.
 */
export default function CloseIncidentForm({
  incidentId,
  currentStatus = INCIDENT_STATUS.OPEN,
  currentResolvedAt = null,
  currentResolutionNote = "",
}) {
  const [status, setStatus] = useState(currentStatus);
  const [resolvedAt, setResolvedAt] = useState(currentResolvedAt);
  const [resolutionNote, setResolutionNote] = useState("");
  const [rootCauseId, setRootCauseId] = useState("");
  const [rootCauses, setRootCauses] = useState([]);
  const [isLoadingRootCauses, setIsLoadingRootCauses] = useState(false);
  const [rootCauseErrorMessage, setRootCauseErrorMessage] = useState("");
  const [savedResolutionNote, setSavedResolutionNote] = useState(
    currentResolutionNote,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /**
   * Sincroniza props externas cuando cambia el incidente renderizado.
   */
  useEffect(() => {
    setStatus(currentStatus);
    setResolvedAt(currentResolvedAt);
    setSavedResolutionNote(currentResolutionNote);
  }, [currentStatus, currentResolvedAt, currentResolutionNote]);

  /**
   * Carga el catálogo de causas raíz disponible para resolución.
   */
  useEffect(() => {
    async function loadRootCauses() {
      setIsLoadingRootCauses(true);
      setRootCauseErrorMessage("");

      try {
        const loadedRootCauses = await getRootCauses();

        setRootCauses(loadedRootCauses);
      } catch (error) {
        setRootCauses([]);
        setRootCauseErrorMessage(
          error?.message || "No se pudieron cargar las causas raíz.",
        );
      } finally {
        setIsLoadingRootCauses(false);
      }
    }

    if (!currentStatus || currentStatus === INCIDENT_STATUS.CLOSED) {
      return;
    }

    loadRootCauses();
  }, [currentStatus]);

  /**
   * Cierra el reporte mediante API real.
   */
  async function handleSubmit(event) {
    event.preventDefault();

    const cleanResolutionNote = resolutionNote.trim();

    if (!cleanResolutionNote) {
      setErrorMessage("La solución aplicada es obligatoria.");
      setSuccessMessage("");
      return;
    }

    if (cleanResolutionNote.length > SOLUTION_MAX_LENGTH) {
      setErrorMessage(
        `La solución no puede superar los ${SOLUTION_MAX_LENGTH} caracteres.`,
      );
      setSuccessMessage("");
      return;
    }

    if (rootCauses.length > 0 && !rootCauseId) {
      setErrorMessage("Seleccioná una causa raíz para cerrar el incidente.");
      setSuccessMessage("");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const updatedIncident = await resolveIncident(incidentId, {
        resolutionNote: cleanResolutionNote,
        rootCauseId,
      });

      setStatus(updatedIncident.status);
      setResolvedAt(updatedIncident.resolvedAt);
      setSavedResolutionNote(
        updatedIncident.resolutionNote || cleanResolutionNote,
      );
      setResolutionNote("");
      setRootCauseId("");
      setSuccessMessage(`Incidente #${incidentId} cerrado correctamente.`);

      window.dispatchEvent(
        new CustomEvent("opscore-incident-updated", {
          detail: {
            incidentId,
          },
        }),
      );
    } catch (error) {
      setErrorMessage(error?.message || "No se pudo cerrar el incidente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const isClosed = status === INCIDENT_STATUS.CLOSED;
  const canClose = status === INCIDENT_STATUS.IN_PROGRESS;
  const solutionLength = resolutionNote.length;
  const isSolutionTooLong = solutionLength > SOLUTION_MAX_LENGTH;
  const isRootCauseRequired = rootCauses.length > 0;
  const isSubmitDisabled =
    !canClose ||
    !resolutionNote.trim() ||
    isSolutionTooLong ||
    (isRootCauseRequired && !rootCauseId) ||
    isSubmitting ||
    isLoadingRootCauses;

  return (
    <section className="panel p-6 md:p-8">
      <div className="mb-6">
        <p className="page-eyebrow">Resolución</p>

        <h2 className="text-2xl font-bold tracking-tight text-(--text-primary)">
          Cerrar incidente
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-(--text-muted)">
          Registrá la solución aplicada para cerrar el incidente y dejar
          trazabilidad del trabajo realizado.
        </p>
      </div>

      {isClosed ? (
        <div className="mb-6 rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] p-5">
          <p className="font-bold text-(--status-resolved)">
            Incidente cerrado
          </p>

          <p className="mt-2 text-sm leading-6 text-(--text-secondary)">
            {savedResolutionNote ||
              "Incidente cerrado. La nota de resolución no está disponible."}
          </p>

          <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
            Fecha de resolución
          </p>

          <p className="mt-1 font-bold text-(--text-primary)">
            {resolvedAt ? formatDate(resolvedAt) : "Sin información"}
          </p>
        </div>
      ) : null}

      {!isClosed && !canClose ? (
        <div className="mb-6 rounded-md border border-[rgba(176,137,0,0.3)] bg-[rgba(176,137,0,0.1)] p-5">
          <p className="font-bold text-[#7a5f00]">Asignación requerida</p>

          <p className="mt-2 text-sm leading-6 text-(--text-secondary)">
            El incidente debe estar en estado En proceso antes de poder
            registrarlo como cerrado.
          </p>
        </div>
      ) : null}

      {!isClosed ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="form-group">
            <label htmlFor="resolutionNote" className="form-label">
              Solución aplicada
            </label>

            <textarea
              id="resolutionNote"
              rows="5"
              maxLength={SOLUTION_MAX_LENGTH}
              value={resolutionNote}
              onChange={(event) => {
                setResolutionNote(event.target.value);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              placeholder="Ej: Se reemplazó el sensor defectuoso, se verificó la cinta y se liberó la línea."
              className="form-control"
              disabled={!canClose || isSubmitting}
              aria-invalid={isSolutionTooLong}
              aria-describedby="resolutionNote-counter"
            />

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p
                id="resolutionNote-counter"
                className={`text-sm font-medium ${
                  isSolutionTooLong
                    ? "text-(--status-critical)"
                    : "text-(--text-muted)"
                }`}
              >
                {solutionLength} / {SOLUTION_MAX_LENGTH} caracteres
              </p>

              {isSolutionTooLong ? (
                <p className="text-sm font-medium text-(--status-critical)">
                  La solución no puede superar los {SOLUTION_MAX_LENGTH} caracteres.
                </p>
              ) : null}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="rootCauseId" className="form-label">
              Causa raíz
            </label>

            <select
              id="rootCauseId"
              name="rootCauseId"
              value={rootCauseId}
              onChange={(event) => {
                setRootCauseId(event.target.value);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className="form-control"
              disabled={
                !canClose ||
                isSubmitting ||
                isLoadingRootCauses ||
                rootCauses.length === 0
              }
              aria-describedby={
                rootCauseErrorMessage ? "rootCause-error" : "rootCause-help"
              }
            >
              <option value="">
                {isLoadingRootCauses
                  ? "Cargando causas raíz..."
                  : "Seleccionar causa raíz"}
              </option>

              {rootCauses.map((rootCause) => (
                <option key={rootCause.id} value={rootCause.id}>
                  {rootCause.name}
                </option>
              ))}
            </select>

            {rootCauses.length > 0 ? (
              <p
                id="rootCause-help"
                className="text-sm leading-6 text-(--text-muted)"
              >
                Seleccioná la causa raíz identificada durante la resolución.
              </p>
            ) : null}

            {rootCauseErrorMessage ? (
              <p
                id="rootCause-error"
                className="text-sm font-medium text-(--status-critical)"
                role="alert"
              >
                {rootCauseErrorMessage}
              </p>
            ) : null}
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
            {isSubmitting ? "Cerrando..." : "Cerrar incidente"}
          </button>
        </form>
      ) : null}
    </section>
  );
}
