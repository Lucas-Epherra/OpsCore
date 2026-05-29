const API_URL = process.env.NEXT_PUBLIC_API_URL;

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

const AUTH_ERROR_MESSAGE =
  "Las credenciales de autenticación no se proveyeron. Iniciá sesión nuevamente para continuar.";

const SOLUTION_MAX_LENGTH = 500;
const INCIDENTS_CACHE_TTL_MS = 30_000;

let cachedIncidents = null;
let incidentsCacheExpiresAt = 0;
let pendingIncidentsRequest = null;
let incidentsCacheToken = 0;

const AREA_ID_BY_LABEL = {
  Producción: 5,
  Mantenimiento: 6,
  Calidad: 7,
  Seguridad: 8,
  Logística: 9,
};

const PRIORITY_FROM_API = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  critica: "Crítica",
};

const PRIORITY_TO_API = {
  Baja: "baja",
  Media: "media",
  Alta: "alta",
  Crítica: "critica",
  Critica: "critica",
};

const STATUS_FROM_API = {
  abierto: "Abierto",
  en_proceso: "En proceso",
  asignado: "En proceso",
  resuelto: "Cerrado",
  cerrado: "Cerrado",
};

const SHIFT_FROM_API = {
  manana: "Mañana",
  mañana: "Mañana",
  tarde: "Tarde",
  noche: "Noche",
};

const SHIFT_TO_API = {
  Mañana: "manana",
  Manana: "manana",
  manana: "manana",
  Tarde: "tarde",
  tarde: "tarde",
  Noche: "noche",
};

/**
 * Obtiene todos los incidentes visibles para el usuario autenticado.
 *
 * Usa cache temporal en memoria para evitar requests duplicadas durante
 * navegación rápida entre dashboard/listado.
 *
 * Backend real:
 * GET /api/reportes/
 *
 * @param {{ forceRefresh?: boolean }} [options] - Opciones de lectura.
 * @returns {Promise<Array>} Lista de incidentes normalizados.
 */
export async function getIncidents(options = {}) {
  const { forceRefresh = false } = options;

  if (forceRefresh) {
    invalidateIncidentsCache();
  }

  if (!forceRefresh && hasValidIncidentsCache()) {
    return cloneIncidents(cachedIncidents);
  }

  if (!forceRefresh && pendingIncidentsRequest) {
    const incidents = await pendingIncidentsRequest;

    return cloneIncidents(incidents);
  }

  const requestToken = incidentsCacheToken;

  pendingIncidentsRequest = fetchIncidentsFromApi()
    .then((incidents) => {
      if (requestToken === incidentsCacheToken) {
        setIncidentsCache(incidents);
      }

      return incidents;
    })
    .finally(() => {
      pendingIncidentsRequest = null;
    });

  const incidents = await pendingIncidentsRequest;

  return cloneIncidents(incidents);
}

/**
 * Obtiene un incidente por ID desde Django.
 *
 * Backend real:
 * GET /api/reportes/:id/
 *
 * @param {string | number} id - ID del reporte.
 * @returns {Promise<object | null>} Incidente normalizado o null.
 */
export async function getIncidentById(id) {
  try {
    const response = await fetch(`${getApiUrl()}/reportes/${id}/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudo obtener el detalle del reporte.",
      );
    }

    return mapReporteToIncident(responseData);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Crea un nuevo incidente/reporte en Django.
 *
 * Backend real:
 * POST /api/reportes/
 *
 * @param {object} incidentData - Datos del formulario.
 * @returns {Promise<object>} Incidente creado normalizado.
 */
export async function createIncident(incidentData) {
  try {
    const response = await fetch(`${getApiUrl()}/reportes/`, {
      method: "POST",
      headers: buildJsonHeaders(),
      body: JSON.stringify(mapIncidentToReportePayload(incidentData)),
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) ||
          "No se pudo registrar el incidente. Intentá nuevamente.",
      );
    }

    const createdIncident = mapReporteToIncident(responseData || {});

    notifyIncidentUpdated();

    return {
      ...createdIncident,
      title: createdIncident.title || incidentData.title,
      description: createdIncident.description || incidentData.description,
      area: createdIncident.area || incidentData.area,
      type:
        createdIncident.type && createdIncident.type !== "Sin tipo"
          ? createdIncident.type
          : incidentData.type || "Sin tipo",
      priority: createdIncident.priority || incidentData.priority,
      shift: createdIncident.shift || incidentData.shift,
      location: createdIncident.location || incidentData.location,
    };
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Obtiene el catálogo real de tipos de incidente desde Django.
 *
 * Backend real:
 * GET /api/tipos-incidente/
 *
 * @returns {Promise<Array<{ id: string, name: string, description: string, raw: object }>>} Tipos normalizados.
 */
export async function getIncidentTypes() {
  try {
    const response = await fetch(`${getApiUrl()}/tipos-incidente/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudieron obtener los tipos de incidente.",
      );
    }

    if (!Array.isArray(responseData)) {
      return [];
    }

    return responseData.map(mapTipoIncidenteToOption);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Obtiene el catálogo real de causas raíz desde Django.
 *
 * Backend real:
 * GET /api/causas-raiz/
 *
 * @returns {Promise<Array<{ id: string, name: string, description: string, raw: object }>>} Causas raíz normalizadas.
 */
export async function getRootCauses() {
  try {
    const response = await fetch(`${getApiUrl()}/causas-raiz/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudieron obtener las causas raíz.",
      );
    }

    if (!Array.isArray(responseData)) {
      return [];
    }

    return responseData.map(mapRootCauseToOption);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Obtiene usuarios activos que pueden ser asignados como técnicos.
 *
 * Backend real:
 * GET /api/usuarios/tecnicos/
 *
 * @returns {Promise<Array>} Usuarios técnicos activos normalizados.
 */
export async function getAssignableUsers() {
  try {
    const response = await fetch(`${getApiUrl()}/usuarios/tecnicos/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudieron obtener los técnicos asignables.",
      );
    }

    if (!Array.isArray(responseData)) {
      return [];
    }

    return responseData.map(mapUsuarioToAssignableUser);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Asigna un técnico responsable a un reporte.
 *
 * Backend real:
 * PATCH /api/reportes/:id/asignar/
 *
 * @param {string | number} incidentId - ID del reporte.
 * @param {{ assignedUserId?: string | number, technicianId?: string | number }} technicianData - Técnico seleccionado.
 * @returns {Promise<object>} Reporte actualizado.
 */
export async function assignTechnicianToIncident(incidentId, technicianData) {
  const assignedUserId = Number(
    technicianData.assignedUserId || technicianData.technicianId,
  );

  if (!assignedUserId) {
    throw new Error("Seleccioná un técnico válido para asignar el reporte.");
  }

  try {
    const response = await fetch(
      `${getApiUrl()}/reportes/${incidentId}/asignar/`,
      {
        method: "PATCH",
        headers: buildJsonHeaders(),
        body: JSON.stringify({
          asignado_a: assignedUserId,
        }),
        credentials: "include",
        cache: "no-store",
      },
    );

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) ||
          "No se pudo asignar el técnico al reporte.",
      );
    }

    notifyIncidentUpdated();

    return mapReporteToIncident(responseData);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Resuelve/cierra un reporte.
 *
 * Backend real:
 * PATCH /api/reportes/:id/resolver/
 *
 * @param {string | number} incidentId - ID del reporte.
 * @param {string | { resolutionNote?: string, rootCauseId?: string | number }} resolutionData - Solución aplicada o payload de resolución.
 * @returns {Promise<object>} Reporte actualizado.
 */
export async function resolveIncident(incidentId, resolutionData) {
  const cleanResolutionNote = getResolutionNoteFromPayload(resolutionData);
  const rootCauseId = getRootCauseIdFromPayload(resolutionData);

  if (!cleanResolutionNote) {
    throw new Error("La solución aplicada es obligatoria.");
  }

  if (cleanResolutionNote.length > SOLUTION_MAX_LENGTH) {
    throw new Error(
      `La solución no puede superar los ${SOLUTION_MAX_LENGTH} caracteres.`,
    );
  }

  const requestBody = {
    solucion: cleanResolutionNote,
  };

  if (rootCauseId) {
    requestBody.causa_raiz = rootCauseId;
  }

  try {
    const response = await fetch(
      `${getApiUrl()}/reportes/${incidentId}/resolver/`,
      {
        method: "PATCH",
        headers: buildJsonHeaders(),
        body: JSON.stringify(requestBody),
        credentials: "include",
        cache: "no-store",
      },
    );

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) || "No se pudo cerrar el reporte.",
      );
    }

    notifyIncidentUpdated();

    return mapReporteToIncident(responseData);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Invalida la cache temporal del listado de incidentes.
 *
 * Debe ejecutarse después de cualquier mutación que pueda cambiar dashboard,
 * listado, asignaciones, estados o métricas.
 *
 * @returns {void}
 */
export function invalidateIncidentsCache() {
  cachedIncidents = null;
  incidentsCacheExpiresAt = 0;
  pendingIncidentsRequest = null;
  incidentsCacheToken += 1;
}

/**
 * Lee incidentes reales desde Django sin usar la cache de memoria.
 *
 * @returns {Promise<Array>} Incidentes normalizados.
 */
async function fetchIncidentsFromApi() {
  try {
    const response = await fetch(`${getApiUrl()}/reportes/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    assertAuthenticatedResponse(response, responseData);

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudieron obtener los reportes.",
      );
    }

    if (!Array.isArray(responseData)) {
      return [];
    }

    return responseData.map(mapReporteToIncident);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Determina si la cache de incidentes sigue vigente.
 *
 * @returns {boolean} True si existe cache válida.
 */
function hasValidIncidentsCache() {
  return Array.isArray(cachedIncidents) && Date.now() < incidentsCacheExpiresAt;
}

/**
 * Guarda incidentes normalizados en cache temporal.
 *
 * @param {Array} incidents - Incidentes normalizados.
 * @returns {void}
 */
function setIncidentsCache(incidents) {
  cachedIncidents = cloneIncidents(incidents);
  incidentsCacheExpiresAt = Date.now() + INCIDENTS_CACHE_TTL_MS;
}

/**
 * Clona superficialmente la lista de incidentes para evitar mutaciones
 * accidentales sobre la cache compartida del módulo.
 *
 * @param {Array} incidents - Incidentes normalizados.
 * @returns {Array} Incidentes clonados.
 */
function cloneIncidents(incidents) {
  if (!Array.isArray(incidents)) {
    return [];
  }

  return incidents.map((incident) => ({ ...incident }));
}

/**
 * Obtiene la solución desde el payload de resolución.
 *
 * Mantiene compatibilidad con llamadas anteriores donde se enviaba un string.
 *
 * @param {string | { resolutionNote?: string }} resolutionData - Payload de resolución.
 * @returns {string} Solución limpia.
 */
function getResolutionNoteFromPayload(resolutionData) {
  if (typeof resolutionData === "string") {
    return resolutionData.trim();
  }

  return String(resolutionData?.resolutionNote || "").trim();
}

/**
 * Obtiene el ID de causa raíz desde el payload de resolución.
 *
 * @param {{ rootCauseId?: string | number } | string} resolutionData - Payload de resolución.
 * @returns {number | null} ID numérico o null.
 */
function getRootCauseIdFromPayload(resolutionData) {
  if (!resolutionData || typeof resolutionData === "string") {
    return null;
  }

  const rootCauseId = Number(resolutionData.rootCauseId);

  return Number.isFinite(rootCauseId) && rootCauseId > 0 ? rootCauseId : null;
}

/**
 * Construye headers JSON para requests con body.
 *
 * No incluye Authorization porque la autenticación viaja por cookies HttpOnly.
 *
 * @returns {{ "Content-Type": string }} Headers JSON.
 */
function buildJsonHeaders() {
  return {
    "Content-Type": "application/json",
  };
}

/**
 * Obtiene la base URL de la API desde variables de entorno.
 *
 * @returns {string} Base URL de Django.
 */
function getApiUrl() {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  return API_URL;
}

/**
 * Lanza error de autenticación si Django rechaza la sesión.
 *
 * @param {Response} response - Respuesta HTTP.
 * @param {unknown} responseData - Body parseado.
 * @returns {void}
 */
function assertAuthenticatedResponse(response, responseData) {
  if (response.status !== 401 && response.status !== 403) {
    return;
  }

  invalidateIncidentsCache();

  throw new Error(
    responseData?.detail || responseData?.message || AUTH_ERROR_MESSAGE,
  );
}

/**
 * Notifica a los componentes cliente que cambió un incidente.
 *
 * También invalida la cache local para que la siguiente lectura consulte
 * datos frescos desde el backend.
 *
 * @returns {void}
 */
function notifyIncidentUpdated() {
  invalidateIncidentsCache();

  if (typeof window === "undefined") return;

  window.dispatchEvent(new CustomEvent("opscore-incident-updated"));
}

/**
 * Adapta un reporte Django al modelo usado por el frontend.
 *
 * @param {Record<string, unknown>} reporte - Reporte devuelto por Django.
 * @returns {object} Incidente normalizado.
 */
function mapReporteToIncident(reporte) {
  return {
    id: reporte.id ? String(reporte.id) : "",
    title: reporte.titulo || "Sin título",
    description: reporte.descripcion || reporte.description || "",
    area: reporte.area_nombre || getFallbackAreaName(reporte.area),
    type:
      reporte.tipo_incidente_nombre ||
      reporte.tipo_incidente?.nombre ||
      reporte.otro_tipo ||
      "Sin tipo",
    priority: mapPriorityFromApi(reporte.prioridad),
    status: mapStatusFromApi(reporte.estado),
    shift: mapShiftFromApi(reporte.turno),
    location: reporte.sector_ubicacion || "",
    reportedBy: reporte.reportado_por_nombre || "Sin reportante",
    assignedTo:
      reporte.asignado_a_nombre || reporte.asignado_a?.nombre || "Sin asignar",
    assignedToId: reporte.asignado_a || null,
    createdAt: reporte.fecha_reporte || null,
    assignedAt: reporte.fecha_asignacion || null,
    resolvedAt: reporte.fecha_resolucion || null,
    resolutionTime: reporte.tiempo_resolucion || null,
    resolutionNote: reporte.solucion || "",
    rootCause:
      reporte.causa_raiz_nombre ||
      reporte.causa_raiz?.nombre ||
      reporte.causa_raiz?.name ||
      reporte.root_cause_name ||
      reporte.rootCause ||
      reporte.causa_raiz ||
      null,
    rootCauseId:
      reporte.causa_raiz?.id ||
      reporte.causa_raiz?.pk ||
      reporte.causa_raiz ||
      null,
    history: reporte.historial || [],
    files: reporte.archivos || [],
    raw: reporte,
  };
}

/**
 * Adapta el payload actual del formulario frontend al body real de Django.
 *
 * Si el usuario eligió un tipo real del catálogo, enviamos `tipo_incidente`.
 * Si el usuario eligió "Otro", enviamos `otro_tipo`.
 *
 * @param {object} incidentData - Datos del formulario.
 * @returns {object} Payload para Django.
 */
function mapIncidentToReportePayload(incidentData) {
  const payload = {
    titulo: incidentData.title,
    descripcion: incidentData.description,
    area: mapAreaToApiId(incidentData.area),
    prioridad: mapPriorityToApi(incidentData.priority),
    turno: mapShiftToApi(incidentData.shift),
    sector_ubicacion: incidentData.location,
  };

  if (incidentData.typeId) {
    payload.tipo_incidente = Number(incidentData.typeId);
  }

  if (!incidentData.typeId && incidentData.type) {
    payload.otro_tipo = incidentData.type;
  }

  return payload;
}

/**
 * Adapta un usuario Django a una opción asignable.
 *
 * @param {Record<string, unknown>} user - Usuario Django.
 * @returns {object} Usuario normalizado.
 */
function mapUsuarioToAssignableUser(user) {
  return {
    id: String(user.id),
    name: user.nombre || user.email || `Usuario ${user.id}`,
    email: user.email || "",
    role: user.rol || "",
    areaId: user.area || null,
    isActive: Boolean(user.activo),
    raw: user,
  };
}

/**
 * Adapta un tipo de incidente Django a una opción usable por el formulario.
 *
 * @param {Record<string, unknown>} type - Tipo de incidente Django.
 * @returns {{ id: string, name: string, description: string, raw: object }} Tipo normalizado.
 */
function mapTipoIncidenteToOption(type) {
  return {
    id: String(type.id),
    name: type.nombre || `Tipo ${type.id}`,
    description: type.descripcion || "",
    raw: type,
  };
}

/**
 * Adapta una causa raíz Django a una opción usable por el formulario.
 *
 * @param {Record<string, unknown>} rootCause - Causa raíz Django.
 * @returns {{ id: string, name: string, description: string, raw: object }} Causa raíz normalizada.
 */
function mapRootCauseToOption(rootCause) {
  return {
    id: String(rootCause.id),
    name: rootCause.nombre || rootCause.name || `Causa raíz ${rootCause.id}`,
    description: rootCause.descripcion || rootCause.description || "",
    raw: rootCause,
  };
}

/**
 * Mapea prioridad Django a label frontend.
 *
 * @param {string} priority - Prioridad backend.
 * @returns {string} Prioridad legible.
 */
function mapPriorityFromApi(priority) {
  return PRIORITY_FROM_API[priority] || priority || "Sin prioridad";
}

/**
 * Mapea prioridad frontend a valor Django.
 *
 * @param {string} priority - Prioridad frontend.
 * @returns {string} Prioridad backend.
 */
function mapPriorityToApi(priority) {
  return PRIORITY_TO_API[priority] || priority;
}

/**
 * Mapea estado Django a label frontend.
 *
 * @param {string} status - Estado backend.
 * @returns {string} Estado legible.
 */
function mapStatusFromApi(status) {
  return STATUS_FROM_API[status] || status || "Sin estado";
}

/**
 * Mapea turno Django a label frontend.
 *
 * @param {string} shift - Turno backend.
 * @returns {string} Turno legible.
 */
function mapShiftFromApi(shift) {
  return SHIFT_FROM_API[shift] || shift || "";
}

/**
 * Mapea turno frontend a valor Django.
 *
 * @param {string} shift - Turno frontend.
 * @returns {string} Turno backend.
 */
function mapShiftToApi(shift) {
  return SHIFT_TO_API[shift] || shift;
}

/**
 * Mapea área visible en frontend al ID real cargado en Django.
 *
 * @param {string | number} area - Área seleccionada.
 * @returns {number} ID de área Django.
 */
function mapAreaToApiId(area) {
  if (typeof area === "number") return area;

  if (typeof area === "string" && /^\d+$/.test(area)) {
    return Number(area);
  }

  const areaId = AREA_ID_BY_LABEL[area];

  if (!areaId) {
    throw new Error(
      `No se pudo mapear el área "${area}" a un ID válido de Django.`,
    );
  }

  return areaId;
}

/**
 * Devuelve un nombre auxiliar si el backend no manda area_nombre.
 *
 * @param {number | null | undefined} areaId - ID del área.
 * @returns {string} Nombre del área.
 */
function getFallbackAreaName(areaId) {
  const matchedEntry = Object.entries(AREA_ID_BY_LABEL).find(
    ([, id]) => id === areaId,
  );

  return matchedEntry?.[0] || "Sin área";
}

/**
 * Intenta extraer un mensaje legible de errores DRF.
 *
 * @param {unknown} responseData - Body de error.
 * @returns {string | null} Mensaje legible.
 */
function getApiErrorMessage(responseData) {
  if (!responseData || typeof responseData !== "object") return null;

  if (typeof responseData.detail === "string") return responseData.detail;
  if (typeof responseData.message === "string") return responseData.message;

  const firstError = Object.entries(responseData)[0];

  if (!firstError) return null;

  const [field, messages] = firstError;

  if (Array.isArray(messages)) {
    return `${field}: ${messages.join(" ")}`;
  }

  if (typeof messages === "string") {
    return `${field}: ${messages}`;
  }

  return null;
}

/**
 * Lee JSON de una respuesta HTTP sin romper si el body viene vacío.
 *
 * @param {Response} response - Respuesta fetch.
 * @returns {Promise<unknown | null>} JSON parseado o null.
 */
async function safelyReadJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}