const OPEN_STATUS_VALUES = [
  "abierto",
  "abierta",
  "open",
  "pendiente",
  "nuevo",
  "nueva",
  "reported",
];

const RESOLVED_STATUS_VALUES = [
  "resuelto",
  "resuelta",
  "cerrado",
  "cerrada",
  "resolved",
  "closed",
  "done",
  "finalizado",
  "finalizada",
];

const UNASSIGNED_VALUES = [
  "",
  "sin asignar",
  "sin responsable",
  "no asignado",
  "no asignada",
  "unassigned",
  "none",
  "null",
  "undefined",
];

const SUPERVISOR_ROLES = ["supervisor", "admin", "administrador"];

const MANAGER_ROLES = ["manager", "gerente", "admin", "administrador"];

const TECHNICIAN_ROLES = [
  "tecnico",
  "tecnica",
  "técnico",
  "técnica",
  "technician",
];

const SUPERVISOR_RESOLVED_NOTIFICATION_DAYS = 7;

/**
 * Normaliza texto para comparar valores del backend sin depender de tildes,
 * mayúsculas o espacios.
 *
 * @param {unknown} value - Valor a normalizar.
 * @returns {string} Texto normalizado.
 */
export function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Obtiene el rol normalizado del usuario autenticado.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {string} Rol normalizado.
 */
export function getUserRole(user) {
  return normalizeText(
    user?.rol ??
      user?.role ??
      user?.tipo_usuario ??
      user?.tipoUsuario ??
      user?.user_role,
  );
}

/**
 * Determina si el usuario puede ver alertas de supervisión.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {boolean} True si tiene rol supervisor/admin.
 */
export function isSupervisorUser(user) {
  return SUPERVISOR_ROLES.includes(getUserRole(user));
}

/**
 * Determina si el usuario puede ver análisis semanal de gestión.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {boolean} True si tiene rol manager/admin.
 */
export function isManagerUser(user) {
  return MANAGER_ROLES.includes(getUserRole(user));
}

/**
 * Determina si el usuario puede ver alertas de técnico.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {boolean} True si tiene rol técnico.
 */
export function isTechnicianUser(user) {
  return TECHNICIAN_ROLES.includes(getUserRole(user));
}

/**
 * Obtiene un ID estable del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} ID normalizado.
 */
export function getIncidentId(incident) {
  return String(incident?.id ?? incident?.uuid ?? incident?.codigo ?? "");
}

/**
 * Obtiene un título legible del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Título.
 */
export function getIncidentTitle(incident) {
  const id = getIncidentId(incident);

  return String(
    incident?.title ??
      incident?.titulo ??
      incident?.nombre ??
      incident?.name ??
      `Incidente #${id || "sin ID"}`,
  );
}

/**
 * Obtiene el estado normalizado del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Estado normalizado.
 */
export function getIncidentStatus(incident) {
  return normalizeText(
    incident?.status ??
      incident?.estado ??
      incident?.estado_nombre ??
      incident?.status_name ??
      incident?.state,
  );
}

/**
 * Determina si el incidente está abierto.
 *
 * En el MVP, "Abierto" representa un incidente nuevo que requiere revisión
 * inicial del supervisor. Esta regla evita depender del campo visual
 * `assignedTo`, que puede venir con un valor incorrecto desde backend.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {boolean} True si el incidente está abierto.
 */
export function isOpenIncident(incident) {
  const status = getIncidentStatus(incident);

  return OPEN_STATUS_VALUES.some((value) => status.includes(value));
}

/**
 * Determina si un incidente está resuelto/cerrado.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {boolean} True si está resuelto.
 */
export function isResolvedIncident(incident) {
  const status = getIncidentStatus(incident);

  return RESOLVED_STATUS_VALUES.some((value) => status.includes(value));
}

/**
 * Obtiene el área del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Área.
 */
export function getIncidentArea(incident) {
  return String(
    incident?.area ??
      incident?.area_nombre ??
      incident?.area?.nombre ??
      incident?.area?.name ??
      "Sin área",
  );
}

/**
 * Obtiene el tipo de incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Tipo.
 */
export function getIncidentType(incident) {
  return String(
    incident?.type ??
      incident?.tipo ??
      incident?.tipo_incidente_nombre ??
      incident?.tipo_incidente?.nombre ??
      incident?.tipo_incidente?.name ??
      incident?.incident_type ??
      "Sin tipo",
  );
}

/**
 * Obtiene la causa raíz cuando está disponible.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Causa raíz.
 */
export function getIncidentRootCause(incident) {
  return String(
    incident?.rootCause ??
      incident?.root_cause ??
      incident?.root_cause_name ??
      incident?.causa_raiz_nombre ??
      incident?.causa_raiz?.nombre ??
      incident?.causa_raiz?.name ??
      "Sin causa raíz registrada",
  );
}

/**
 * Obtiene el ID del técnico asignado contemplando distintas formas de API.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} ID del técnico asignado.
 */
export function getAssignedTechnicianId(incident) {
  const assigned =
    incident?.assignedToId ??
    incident?.asignado_a_id ??
    incident?.assigned_to_id ??
    incident?.tecnico_asignado_id ??
    incident?.technician_id ??
    incident?.asignado_a ??
    incident?.assigned_to ??
    incident?.tecnico_asignado ??
    incident?.technician;

  if (!assigned) {
    return "";
  }

  if (typeof assigned === "object") {
    return String(assigned.id ?? assigned.pk ?? assigned.user_id ?? "");
  }

  return String(assigned);
}

/**
 * Obtiene el nombre del técnico asignado contemplando distintas formas de API.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {string} Nombre del técnico asignado.
 */
export function getAssignedTechnicianName(incident) {
  const assigned =
    incident?.assignedTo ??
    incident?.asignado_a ??
    incident?.assigned_to ??
    incident?.tecnico_asignado ??
    incident?.technician;

  if (typeof assigned === "object" && assigned !== null) {
    return String(
      assigned.nombre ??
        assigned.name ??
        assigned.username ??
        assigned.email ??
        "",
    );
  }

  return String(
    incident?.assignedToName ??
      incident?.asignado_a_nombre ??
      incident?.assigned_to_name ??
      incident?.tecnico_asignado_nombre ??
      assigned ??
      "",
  );
}

/**
 * Determina si un valor representa una asignación real.
 *
 * @param {unknown} value - Valor recibido.
 * @returns {boolean} True si es una asignación útil.
 */
function hasMeaningfulAssignedValue(value) {
  const normalizedValue = normalizeText(value);

  return !UNASSIGNED_VALUES.includes(normalizedValue);
}

/**
 * Determina si el incidente tiene técnico asignado.
 *
 * Esta función sigue siendo útil para lecturas internas, pero las alertas del
 * supervisor no dependen de esto porque el backend puede devolver un responsable
 * visual incorrecto en incidentes recién creados.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {boolean} True si tiene responsable asignado.
 */
export function isIncidentAssigned(incident) {
  const assignedId = getAssignedTechnicianId(incident);
  const assignedName = getAssignedTechnicianName(incident);

  return (
    hasMeaningfulAssignedValue(assignedId) ||
    hasMeaningfulAssignedValue(assignedName)
  );
}

/**
 * Convierte una fecha del backend en Date de forma segura.
 *
 * @param {unknown} value - Fecha cruda.
 * @returns {Date | null} Fecha válida o null.
 */
export function parseIncidentDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

/**
 * Busca una fecha dentro del historial del incidente según palabras clave.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @param {string[]} actionKeywords - Palabras clave de acción.
 * @param {"first" | "last"} strategy - Estrategia de búsqueda.
 * @returns {Date | null} Fecha encontrada.
 */
export function findHistoryDate(incident, actionKeywords, strategy = "first") {
  const history = Array.isArray(incident?.historial)
    ? incident.historial
    : Array.isArray(incident?.history)
      ? incident.history
      : [];

  const entries = strategy === "last" ? [...history].reverse() : history;

  const match = entries.find((entry) => {
    const action = normalizeText(
      entry?.accion ?? entry?.action ?? entry?.tipo ?? entry?.type,
    );

    return actionKeywords.some((keyword) => action.includes(keyword));
  });

  return parseIncidentDate(
    match?.fecha ??
      match?.created_at ??
      match?.createdAt ??
      match?.date ??
      match?.timestamp,
  );
}

/**
 * Obtiene la fecha de creación del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {Date | null} Fecha de creación.
 */
export function getIncidentCreatedDate(incident) {
  return (
    parseIncidentDate(
      incident?.createdAt ??
        incident?.created_at ??
        incident?.fecha_reporte ??
        incident?.fecha_creacion ??
        incident?.creado_en ??
        incident?.created ??
        incident?.fecha,
    ) ?? findHistoryDate(incident, ["creado", "created", "reportado"], "first")
  );
}

/**
 * Obtiene la fecha de resolución/cierre del incidente.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {Date | null} Fecha de resolución.
 */
export function getIncidentResolvedDate(incident) {
  return (
    parseIncidentDate(
      incident?.resolvedAt ??
        incident?.resolved_at ??
        incident?.fecha_resolucion ??
        incident?.resuelto_en ??
        incident?.closed_at ??
        incident?.cerrado_en,
    ) ??
    findHistoryDate(
      incident,
      ["resuelto", "resolved", "cerrado", "closed", "finalizado"],
      "last",
    )
  );
}

/**
 * Convierte un tiempo de resolución del backend a milisegundos.
 *
 * Soporta:
 * - número en milisegundos
 * - string numérico
 * - formato HH:MM:SS
 * - formato HH:MM:SS.microsegundos
 * - formato DD HH:MM:SS
 *
 * @param {unknown} value - Tiempo de resolución crudo.
 * @returns {number | null} Duración en milisegundos.
 */
function parseResolutionTimeMs(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const rawValue = String(value).trim();

  if (/^\d+$/.test(rawValue)) {
    return Number(rawValue);
  }

  const durationMatch = rawValue.match(
    /^(?:(\d+)\s+)?(\d{1,3}):(\d{2}):(\d{2})(?:\.(\d+))?$/,
  );

  if (!durationMatch) {
    return null;
  }

  const [, days = "0", hours, minutes, seconds, fraction = "0"] =
    durationMatch;

  const millisecondsFromFraction = Number(
    fraction.padEnd(3, "0").slice(0, 3),
  );

  return (
    (Number(days) * 24 * 60 * 60 +
      Number(hours) * 60 * 60 +
      Number(minutes) * 60 +
      Number(seconds)) *
      1000 +
    millisecondsFromFraction
  );
}

/**
 * Calcula la duración de resolución en milisegundos.
 *
 * Primero intenta calcular con fecha de creación y fecha de resolución.
 * Si esas fechas no están disponibles, usa `resolutionTime` / `tiempo_resolucion`
 * como fallback.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {number | null} Duración en ms o null.
 */
export function getResolutionDurationMs(incident) {
  const createdDate = getIncidentCreatedDate(incident);
  const resolvedDate = getIncidentResolvedDate(incident);

  if (createdDate && resolvedDate) {
    const durationMs = resolvedDate.getTime() - createdDate.getTime();

    if (durationMs >= 0) {
      return durationMs;
    }
  }

  return parseResolutionTimeMs(
    incident?.resolutionTime ?? incident?.tiempo_resolucion,
  );
}

/**
 * Formatea una duración en una etiqueta legible.
 *
 * @param {number | null} durationMs - Duración en milisegundos.
 * @returns {string} Duración formateada.
 */
export function formatResolutionDuration(durationMs) {
  if (!Number.isFinite(durationMs) || durationMs === null) {
    return "No disponible";
  }

  const totalMinutes = Math.max(1, Math.round(durationMs / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

/**
 * Determina si un incidente debe generar alerta para supervisor.
 *
 * Regla MVP:
 * - Abierto = requiere revisión/asignación del supervisor.
 * - En proceso/asignado = ya avanzó hacia técnico.
 * - Cerrado/resuelto = finalizado.
 *
 * No usamos `assignedTo` como condición principal porque puede venir con un
 * valor visual incorrecto desde backend en incidentes recién creados.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @returns {boolean} True si requiere acción del supervisor.
 */
export function isUnassignedOpenIncident(incident) {
  return isOpenIncident(incident) && !isResolvedIncident(incident);
}

/**
 * Determina si el incidente está asignado al usuario actual.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {boolean} True si el incidente pertenece al usuario.
 */
export function isAssignedToCurrentUser(incident, user) {
  const userId = String(user?.id ?? user?.pk ?? user?.user_id ?? "");
  const username = normalizeText(user?.username ?? user?.nombre ?? user?.name);
  const email = normalizeText(user?.email);

  const assignedId = getAssignedTechnicianId(incident);
  const assignedName = normalizeText(getAssignedTechnicianName(incident));

  return Boolean(
    (userId && assignedId && userId === assignedId) ||
      (username && assignedName && username === assignedName) ||
      (email && assignedName && email === assignedName),
  );
}

/**
 * Determina si un incidente resuelto debe generar alerta para supervisor.
 *
 * La ventana evita inundar la UI con incidentes cerrados históricos.
 *
 * @param {Record<string, unknown>} incident - Incidente.
 * @param {Date} now - Fecha de referencia.
 * @returns {boolean} True si fue resuelto recientemente.
 */
export function isRecentlyResolvedIncident(incident, now = new Date()) {
  return (
    isResolvedIncident(incident) &&
    isWithinLastDays(
      getIncidentResolvedDate(incident),
      SUPERVISOR_RESOLVED_NOTIFICATION_DAYS,
      now,
    )
  );
}

/**
 * Construye alertas internas MVP a partir del estado actual de incidentes.
 *
 * No es realtime, push ni email. Es una capa visual para cubrir el flujo MVP.
 *
 * @param {Record<string, unknown>[]} incidents - Incidentes disponibles.
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {Array<{id: string, title: string, description: string, href: string, type: string}>} Alertas.
 */
export function getWorkflowNotifications(incidents, user) {
  if (!Array.isArray(incidents) || !user) {
    return [];
  }

  const notifications = [];

  if (isSupervisorUser(user)) {
    incidents.filter(isUnassignedOpenIncident).forEach((incident) => {
      const id = getIncidentId(incident);
      const notificationKey = id || normalizeText(getIncidentTitle(incident));

      notifications.push({
        id: `supervisor-open-${notificationKey}`,
        type: "supervisor-alert",
        title: "Incidente pendiente de asignación",
        description: `${getIncidentTitle(incident)} requiere revisión y asignación de un técnico responsable.`,
        href: id ? `/incidents/${id}` : "/incidents",
      });
    });

    incidents
      .filter((incident) => isRecentlyResolvedIncident(incident))
      .forEach((incident) => {
        const id = getIncidentId(incident);
        const notificationKey = id || normalizeText(getIncidentTitle(incident));

        notifications.push({
          id: `supervisor-resolved-${notificationKey}`,
          type: "supervisor-resolved-alert",
          title: "Incidente resuelto",
          description: `${getIncidentTitle(incident)} fue cerrado por el técnico y ya está disponible para revisión.`,
          href: id ? `/incidents/${id}` : "/incidents",
        });
      });
  }

  if (isTechnicianUser(user)) {
    incidents
      .filter((incident) => {
        return (
          !isResolvedIncident(incident) && isAssignedToCurrentUser(incident, user)
        );
      })
      .forEach((incident) => {
        const id = getIncidentId(incident);
        const notificationKey = id || normalizeText(getIncidentTitle(incident));

        notifications.push({
          id: `technician-assigned-${notificationKey}`,
          type: "technician-alert",
          title: "Incidente asignado",
          description: `${getIncidentTitle(incident)} está pendiente de resolución.`,
          href: id ? `/incidents/${id}` : "/incidents",
        });
      });
  }

  return notifications.sort((firstNotification, secondNotification) => {
    return firstNotification.type.localeCompare(secondNotification.type);
  });
}

/**
 * Determina si una fecha está dentro de los últimos N días.
 *
 * @param {Date | null} date - Fecha a evaluar.
 * @param {number} days - Cantidad de días.
 * @param {Date} now - Fecha actual.
 * @returns {boolean} True si está dentro del rango.
 */
export function isWithinLastDays(date, days, now = new Date()) {
  if (!date) {
    return false;
  }

  const startDate = new Date(now);

  startDate.setDate(now.getDate() - (days - 1));
  startDate.setHours(0, 0, 0, 0);

  return date >= startDate && date <= now;
}

/**
 * Agrupa registros por etiqueta y cuenta ocurrencias.
 *
 * @param {Record<string, unknown>[]} records - Registros.
 * @param {(record: Record<string, unknown>) => string} getLabel - Selector de etiqueta.
 * @returns {Array<{label: string, count: number}>} Conteos ordenados.
 */
export function countBy(records, getLabel) {
  const counts = records.reduce((acc, record) => {
    const label = String(getLabel(record) || "Sin dato");

    acc[label] = (acc[label] ?? 0) + 1;

    return acc;
  }, {});

  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Construye métricas semanales para la vista manager.
 *
 * @param {Record<string, unknown>[]} incidents - Incidentes.
 * @param {{ days?: number, now?: Date }} options - Opciones.
 * @returns {{
 *   days: number,
 *   totalCreated: number,
 *   totalResolved: number,
 *   totalOpen: number,
 *   averageResolutionMs: number | null,
 *   averageResolutionLabel: string,
 *   byArea: Array<{label: string, count: number}>,
 *   byType: Array<{label: string, count: number}>,
 *   byRootCause: Array<{label: string, count: number}>
 * }} Métricas.
 */
export function getWeeklyIncidentMetrics(incidents, options = {}) {
  const days = options.days ?? 7;
  const now = options.now ?? new Date();

  const weeklyIncidents = Array.isArray(incidents)
    ? incidents.filter((incident) => {
        return isWithinLastDays(getIncidentCreatedDate(incident), days, now);
      })
    : [];

  const resolvedIncidents = weeklyIncidents.filter(isResolvedIncident);

  const resolutionDurations = resolvedIncidents
    .map(getResolutionDurationMs)
    .filter((duration) => Number.isFinite(duration));

  const averageResolutionMs = resolutionDurations.length
    ? Math.round(
        resolutionDurations.reduce((acc, duration) => acc + duration, 0) /
          resolutionDurations.length,
      )
    : null;

  return {
    days,
    totalCreated: weeklyIncidents.length,
    totalResolved: resolvedIncidents.length,
    totalOpen: weeklyIncidents.length - resolvedIncidents.length,
    averageResolutionMs,
    averageResolutionLabel: formatResolutionDuration(averageResolutionMs),
    byArea: countBy(weeklyIncidents, getIncidentArea),
    byType: countBy(weeklyIncidents, getIncidentType),
    byRootCause: countBy(weeklyIncidents, getIncidentRootCause),
  };
}