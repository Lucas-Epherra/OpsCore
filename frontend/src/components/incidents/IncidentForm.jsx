"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  CUSTOM_INCIDENT_TYPE_OPTION,
  INCIDENT_DESCRIPTION_MAX_LENGTH,
  incidentAreas,
  incidentPriorities,
  incidentShifts,
  incidentTypes,
  initialIncidentFormState,
} from "@/constants/incidentOptions";
import { useAuthSession } from "@/hooks/useAuthSession";
import { createIncident, getIncidentTypes } from "@/lib/api";
import { canViewDashboard, canViewIncidents } from "@/lib/rolePermissions";

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo registrar el incidente. Revisá tu conexión e intentá nuevamente.";

const API_TYPE_VALUE_PREFIX = "api-type:";

/**
 * Formulario principal para reportar incidentes.
 *
 * Carga el catálogo real de tipos de incidente desde Django y envía:
 * - `tipo_incidente` cuando el usuario selecciona un tipo existente.
 * - `otro_tipo` solo cuando el usuario elige "Otro".
 *
 * El reportante no es editable: backend lo registra desde la sesión activa.
 *
 * @returns {JSX.Element} Formulario de creación de incidentes.
 */
export default function IncidentForm() {
  const authSession = useAuthSession();

  const [formData, setFormData] = useState(initialIncidentFormState);
  const [incidentTypeCatalog, setIncidentTypeCatalog] = useState([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(false);
  const [typeCatalogError, setTypeCatalogError] = useState("");
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [lastSubmittedIncident, setLastSubmittedIncident] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCustomTypeSelected = formData.type === CUSTOM_INCIDENT_TYPE_OPTION;

  const reporterLabel = authSession.user?.name || "Usuario autenticado";
  const reporterEmail = authSession.user?.email || "";
  const userCanViewDashboard = canViewDashboard(authSession.user);
  const userCanViewIncidents = canViewIncidents(authSession.user);

  /**
   * Opciones finales del select de tipos.
   *
   * Si la API devuelve catálogo, usamos tipos reales con value `api-type:<id>`.
   * Si falla o todavía no cargó, usamos las opciones estáticas como fallback.
   */
  const incidentTypeOptions = useMemo(() => {
    const apiOptions = incidentTypeCatalog.map((type) => ({
      value: `${API_TYPE_VALUE_PREFIX}${type.id}`,
      label: type.name,
    }));

    if (apiOptions.length > 0) {
      return [
        ...apiOptions,
        {
          value: CUSTOM_INCIDENT_TYPE_OPTION,
          label: CUSTOM_INCIDENT_TYPE_OPTION,
        },
      ];
    }

    return incidentTypes.map((type) => ({
      value: type,
      label: type,
    }));
  }, [incidentTypeCatalog]);

  /**
   * Carga tipos reales desde Django.
   */
  useEffect(() => {
    async function loadIncidentTypes() {
      setIsLoadingTypes(true);
      setTypeCatalogError("");

      try {
        const types = await getIncidentTypes();

        setIncidentTypeCatalog(types);
      } catch (error) {
        setIncidentTypeCatalog([]);
        setTypeCatalogError(
          error?.message ||
            "No se pudieron cargar los tipos reales. Se usarán opciones locales.",
        );
      } finally {
        setIsLoadingTypes(false);
      }
    }

    loadIncidentTypes();
  }, []);

  /**
   * Actualiza el estado del formulario usando el atributo "name" de cada input.
   *
   * @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>} event - Evento del campo.
   * @returns {void}
   */
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => {
      if (name === "type" && value !== CUSTOM_INCIDENT_TYPE_OPTION) {
        return {
          ...currentData,
          type: value,
          customType: "",
        };
      }

      return {
        ...currentData,
        [name]: value,
      };
    });

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
      ...(name === "type" ? { customType: "" } : {}),
    }));

    setSuccessMessage("");
    setErrorMessage("");
  }

  /**
   * Limpia el estado posterior al envío exitoso y permite cargar un nuevo reporte.
   *
   * @returns {void}
   */
  function handleCreateNewReport() {
    setFormData(initialIncidentFormState);
    setErrors({});
    setSuccessMessage("");
    setErrorMessage("");
    setLastSubmittedIncident(null);
    setIsSubmitting(false);
  }

  /**
   * Devuelve el ID de tipo real seleccionado, si aplica.
   *
   * @returns {string | null} ID del tipo real o null.
   */
  function getSelectedTypeId() {
    if (!formData.type.startsWith(API_TYPE_VALUE_PREFIX)) {
      return null;
    }

    return formData.type.replace(API_TYPE_VALUE_PREFIX, "");
  }

  /**
   * Devuelve el label final del tipo elegido.
   *
   * @returns {string} Tipo de incidente resuelto.
   */
  function getResolvedIncidentType() {
    if (formData.type === CUSTOM_INCIDENT_TYPE_OPTION) {
      return formData.customType.trim();
    }

    if (formData.type.startsWith(API_TYPE_VALUE_PREFIX)) {
      const selectedTypeId = getSelectedTypeId();
      const selectedType = incidentTypeCatalog.find((type) => {
        return String(type.id) === String(selectedTypeId);
      });

      return selectedType?.name || "";
    }

    return formData.type;
  }

  /**
   * Normaliza los datos antes de enviarlos a la capa de API.
   *
   * @returns {{
   *   title: string,
   *   area: string,
   *   type: string,
   *   typeId: string | null,
   *   priority: string,
   *   shift: string,
   *   location: string,
   *   description: string
   * }} Payload normalizado.
   */
  function buildIncidentPayload() {
    return {
      title: formData.title.trim(),
      area: formData.area,
      type: getResolvedIncidentType(),
      typeId: getSelectedTypeId(),
      priority: formData.priority,
      shift: formData.shift,
      location: formData.location.trim(),
      description: formData.description.trim(),
    };
  }

  /**
   * Valida los campos obligatorios antes de intentar enviar la petición.
   *
   * @returns {Record<string, string>} Errores de validación por campo.
   */
  function validateForm() {
    const newErrors = {};
    const cleanDescription = formData.description.trim();

    if (!formData.title.trim()) {
      newErrors.title = "El título es obligatorio.";
    }

    if (!formData.area) {
      newErrors.area = "Seleccioná un área.";
    }

    if (!formData.type) {
      newErrors.type = "Seleccioná un tipo de incidente.";
    }

    if (
      formData.type === CUSTOM_INCIDENT_TYPE_OPTION &&
      !formData.customType.trim()
    ) {
      newErrors.customType = "Especificá el tipo de incidente.";
    }

    if (!formData.priority) {
      newErrors.priority = "Seleccioná una prioridad.";
    }

    if (!formData.shift) {
      newErrors.shift = "Seleccioná un turno.";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Indicá el sector, línea o ubicación.";
    }

    if (!cleanDescription) {
      newErrors.description = "La descripción es obligatoria.";
    }

    if (cleanDescription.length > 0 && cleanDescription.length < 15) {
      newErrors.description =
        "La descripción debe tener al menos 15 caracteres.";
    }

    if (cleanDescription.length > INCIDENT_DESCRIPTION_MAX_LENGTH) {
      newErrors.description = `La descripción no puede superar los ${INCIDENT_DESCRIPTION_MAX_LENGTH} caracteres.`;
    }

    return newErrors;
  }

  /**
   * Envía el formulario hacia Django.
   *
   * Si la API falla, no se limpia el formulario y no se muestra éxito.
   *
   * @param {React.FormEvent<HTMLFormElement>} event - Evento submit.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessMessage("");
      setErrorMessage("");
      return;
    }

    const incidentPayload = buildIncidentPayload();

    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const newIncident = await createIncident(incidentPayload);

      const submittedIncident = {
        ...newIncident,
        id: newIncident.id || "",
        title: newIncident.title || incidentPayload.title,
        description: newIncident.description || incidentPayload.description,
        area: newIncident.area || incidentPayload.area,
        type:
          newIncident.type && newIncident.type !== "Sin tipo"
            ? newIncident.type
            : incidentPayload.type || "Sin tipo",
        priority: newIncident.priority || incidentPayload.priority,
        shift: newIncident.shift || incidentPayload.shift,
        location: newIncident.location || incidentPayload.location,
      };

      setLastSubmittedIncident(submittedIncident);
      setSuccessMessage(
        submittedIncident.id
          ? `Incidente #${submittedIncident.id} registrado correctamente.`
          : "Incidente registrado correctamente. El ID estará disponible al consultar el listado.",
      );
      setFormData(initialIncidentFormState);
      setErrors({});

      window.dispatchEvent(
        new CustomEvent("opscore-incident-updated", {
          detail: {
            incidentId: newIncident?.id,
          },
        }),
      );
    } catch (error) {
      setLastSubmittedIncident(null);
      setSuccessMessage("");
      setErrorMessage(error?.message || CONNECTION_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (lastSubmittedIncident) {
    return (
      <section className="panel mt-8 max-w-full overflow-hidden p-5">
        <div className="border-l-4 border-(--status-resolved) pl-4">
          <p className="page-eyebrow">Incidente creado</p>

          <h2 className="text-lg font-bold text-(--text-primary)">
            Registro guardado correctamente
          </h2>

          <p
            className="mt-2 max-w-full wrap-break-word text-sm leading-6 text-(--text-muted)"
            role="status"
          >
            {successMessage}
          </p>
        </div>

        <dl className="mt-5 grid min-w-0 gap-3 rounded-md border border-(--border-muted) bg-(--surface-soft) p-4 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="font-bold text-(--text-primary)">ID</dt>
            <dd className="mt-1 break-all font-mono text-(--text-secondary)">
              {lastSubmittedIncident.id || "Disponible al ver el listado"}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="font-bold text-(--text-primary)">Tipo</dt>
            <dd className="mt-1 wrap-break-word text-(--text-secondary)">
              {lastSubmittedIncident.type || "Sin tipo"}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="font-bold text-(--text-primary)">Área</dt>
            <dd className="mt-1 wrap-break-word text-(--text-secondary)">
              {lastSubmittedIncident.area}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="font-bold text-(--text-primary)">Prioridad</dt>
            <dd className="mt-1 wrap-break-word text-(--text-secondary)">
              {lastSubmittedIncident.priority}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {userCanViewDashboard ? (
            <Link
              href="/dashboard"
              className="btn-primary w-full justify-center sm:w-auto"
            >
              Volver al inicio
            </Link>
          ) : null}

          <button
            type="button"
            onClick={handleCreateNewReport}
            className="btn-secondary w-full justify-center sm:w-auto"
          >
            Nuevo reporte
          </button>

          {userCanViewIncidents ? (
            <Link
              href="/incidents"
              className="btn-secondary w-full justify-center sm:w-auto"
            >
              Ver listado
            </Link>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <div className="mt-8 max-w-full overflow-hidden">
      <form onSubmit={handleSubmit} className="panel space-y-5 p-6">
        <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-4">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-(--text-muted)">
            Reportado por
          </p>

          <p className="mt-2 text-base font-black text-(--text-primary)">
            {authSession.isLoading ? "Validando usuario..." : reporterLabel}
          </p>

          {reporterEmail ? (
            <p className="mt-1 text-sm font-medium text-(--text-muted)">
              {reporterEmail}
            </p>
          ) : null}

          <p className="mt-3 text-sm leading-6 text-(--text-muted)">
            El reportante se registra automáticamente desde la sesión activa.
          </p>
        </div>

        <TextField
          id="title"
          name="title"
          label="Título del incidente"
          value={formData.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="Ej: Falla en cinta transportadora"
        />

        <div className="grid items-start gap-5 md:grid-cols-2">
          <SelectField
            id="area"
            name="area"
            label="Área"
            value={formData.area}
            onChange={handleChange}
            error={errors.area}
            options={incidentAreas.map((area) => ({
              value: area,
              label: area,
            }))}
            placeholder="Seleccionar área"
          />

          <div className="space-y-4">
            <SelectField
              id="type"
              name="type"
              label="Tipo de incidente"
              value={formData.type}
              onChange={handleChange}
              error={errors.type}
              options={incidentTypeOptions}
              placeholder={
                isLoadingTypes ? "Cargando tipos..." : "Seleccionar tipo"
              }
              disabled={isLoadingTypes}
            />

            {typeCatalogError ? (
              <p className="text-sm font-medium text-(--text-muted)">
                {typeCatalogError}
              </p>
            ) : null}

            {isCustomTypeSelected ? (
              <TextField
                id="customType"
                name="customType"
                label="Especificá el tipo de incidente"
                value={formData.customType}
                onChange={handleChange}
                error={errors.customType}
                placeholder="Ej: Derrame menor, bloqueo de acceso, otro caso operativo..."
              />
            ) : null}
          </div>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-2">
          <SelectField
            id="priority"
            name="priority"
            label="Prioridad"
            value={formData.priority}
            onChange={handleChange}
            error={errors.priority}
            options={incidentPriorities.map((priority) => ({
              value: priority,
              label: priority,
            }))}
            placeholder="Seleccionar prioridad"
          />

          <SelectField
            id="shift"
            name="shift"
            label="Turno"
            value={formData.shift}
            onChange={handleChange}
            error={errors.shift}
            options={incidentShifts.map((shift) => ({
              value: shift,
              label: shift,
            }))}
            placeholder="Seleccionar turno"
          />
        </div>

        <TextField
          id="location"
          name="location"
          label="Sector o ubicación"
          value={formData.location}
          onChange={handleChange}
          error={errors.location}
          placeholder="Ej: Línea 2, sector envasado"
        />

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Descripción
          </label>

          <textarea
            id="description"
            name="description"
            rows="5"
            maxLength={INCIDENT_DESCRIPTION_MAX_LENGTH}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describí qué ocurrió, cuándo se detectó y si afecta la operación..."
            className="form-control"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description
                ? "description-error description-counter"
                : "description-counter"
            }
          />

          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            {errors.description ? (
              <p
                id="description-error"
                className="text-sm font-medium text-(--status-critical)"
              >
                {errors.description}
              </p>
            ) : (
              <span aria-hidden="true" />
            )}

            <p
              id="description-counter"
              className="text-sm font-medium text-(--text-muted)"
            >
              {formData.description.length} / {INCIDENT_DESCRIPTION_MAX_LENGTH}{" "}
              caracteres
            </p>
          </div>
        </div>

        {errorMessage ? (
          <div
            className="max-w-full wrap-break-word rounded-md border border-[rgba(220,38,38,0.28)] bg-[rgba(220,38,38,0.08)] px-4 py-3 text-sm font-medium text-(--status-critical)"
            role="alert"
          >
            {errorMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-orange-500 px-6 py-3 text-base font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
        >
          {isSubmitting ? "Registrando..." : "Registrar incidente"}
        </button>
      </form>
    </div>
  );
}

/**
 * Campo input reutilizable dentro del formulario.
 *
 * @param {{
 *   id: string,
 *   name: string,
 *   label: string,
 *   value: string,
 *   onChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
 *   error?: string,
 *   placeholder?: string
 * }} props - Props del campo.
 * @returns {JSX.Element} Campo input.
 */
function TextField({ id, name, label, value, onChange, error, placeholder }) {
  const errorId = `${id}-error`;

  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
      </label>

      <input
        id={id}
        name={name}
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="form-control"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />

      {error ? (
        <p
          id={errorId}
          className="text-sm font-medium text-(--status-critical)"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Campo select reutilizable dentro del formulario.
 *
 * @param {{
 *   id: string,
 *   name: string,
 *   label: string,
 *   value: string,
 *   onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void,
 *   error?: string,
 *   options: Array<{ value: string, label: string }>,
 *   placeholder: string,
 *   disabled?: boolean
 * }} props - Props del campo.
 * @returns {JSX.Element} Campo select.
 */
function SelectField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  options,
  placeholder,
  disabled = false,
}) {
  const errorId = `${id}-error`;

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
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error ? (
        <p
          id={errorId}
          className="text-sm font-medium text-(--status-critical)"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
