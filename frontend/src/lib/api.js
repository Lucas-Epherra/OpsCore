import { incidents } from "@/data/incidents";
import { getAccessToken } from "@/lib/authStorage";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

const AUTH_ERROR_MESSAGE =
  "No hay una sesión activa. Iniciá sesión nuevamente para continuar.";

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
  noche: "noche",
};

/**
 * Obtiene todos los incidentes visibles para el frontend.
 *
 * Backend real:
 * GET /api/reportes/
 *
 * Si no existe sesión, devuelve mock data para no romper desarrollo local.
 */
export async function getIncidents() {
  const token = getAccessToken();

  if (!token) {
    console.warn(AUTH_ERROR_MESSAGE);
    return incidents;
  }

  try {
    const response = await fetch(`${getApiUrl()}/reportes/`, {
      method: "GET",
      headers: buildAuthHeaders(token),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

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
 * Obtiene un incidente por ID desde Django.
 *
 * Backend real:
 * GET /api/reportes/:id/
 */
export async function getIncidentById(id) {
  const token = getAccessToken();

  if (!token) {
    console.warn(AUTH_ERROR_MESSAGE);
    return incidents.find((incident) => String(incident.id) === String(id));
  }

  try {
    const response = await fetch(`${getApiUrl()}/reportes/${id}/`, {
      method: "GET",
      headers: buildAuthHeaders(token),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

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
 */
export async function createIncident(incidentData) {
  const token = getAccessToken();

  if (!token) {
    throw new Error(AUTH_ERROR_MESSAGE);
  }

  try {
    const response = await fetch(`${getApiUrl()}/reportes/`, {
      method: "POST",
      headers: buildAuthHeaders(token),
      body: JSON.stringify(mapIncidentToReportePayload(incidentData)),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) ||
          "No se pudo registrar el incidente. Intentá nuevamente.",
      );
    }
    const createdIncident = mapReporteToIncident(responseData || {});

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
 */

export async function getIncidentTypes() {
  const token = getAccessToken();

  if (!token) {
    throw new Error(AUTH_ERROR_MESSAGE);
  }

  try {
    const response = await fetch(`${getApiUrl()}/tipos-incidente/`, {
      method: "GET",
      headers: buildAuthHeaders(token),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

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
 * Obtiene usuarios activos que pueden ser asignados como técnicos.
 *
 * Backend real:
 * GET /api/usuarios/
 */
export async function getAssignableUsers() {
  const token = getAccessToken();

  if (!token) {
    throw new Error(AUTH_ERROR_MESSAGE);
  }

  try {
    const response = await fetch(`${getApiUrl()}/usuarios/`, {
      method: "GET",
      headers: buildAuthHeaders(token),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudieron obtener los usuarios asignables.",
      );
    }

    if (!Array.isArray(responseData)) {
      return [];
    }

    return responseData
      .map(mapUsuarioToAssignableUser)
      .filter((user) => user.isActive && user.role === "tecnico");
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
 * Body confirmado:
 * {
 *   asignado_a: number
 * }
 */
export async function assignTechnicianToIncident(incidentId, technicianData) {
  const token = getAccessToken();

  if (!token) {
    throw new Error(AUTH_ERROR_MESSAGE);
  }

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
        headers: buildAuthHeaders(token),
        body: JSON.stringify({
          asignado_a: assignedUserId,
        }),
        cache: "no-store",
      },
    );

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) ||
          "No se pudo asignar el técnico al reporte.",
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
 * Resuelve/cierra un reporte.
 *
 * Backend real:
 * PATCH /api/reportes/:id/resolver/
 *
 * Body confirmado:
 * {
 *   solucion: string
 * }
 */
export async function resolveIncident(incidentId, resolutionNote) {
  const token = getAccessToken();

  if (!token) {
    throw new Error(AUTH_ERROR_MESSAGE);
  }

  const cleanResolutionNote = resolutionNote.trim();

  if (!cleanResolutionNote) {
    throw new Error("La solución aplicada es obligatoria.");
  }

  try {
    const response = await fetch(
      `${getApiUrl()}/reportes/${incidentId}/resolver/`,
      {
        method: "PATCH",
        headers: buildAuthHeaders(token),
        body: JSON.stringify({
          solucion: cleanResolutionNote,
        }),
        cache: "no-store",
      },
    );

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(
        getApiErrorMessage(responseData) || "No se pudo cerrar el reporte.",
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
 * Construye headers autenticados para Django.
 */
function buildAuthHeaders(token) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Obtiene la base URL de la API desde variables de entorno.
 */
function getApiUrl() {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  return API_URL;
}

/**
 * Adapta un reporte Django al modelo usado por el frontend.
 */
function mapReporteToIncident(reporte) {
  return {
    id: reporte.id ? String(reporte.id) : "",
    title: reporte.titulo || "Sin título",
    description: reporte.descripcion || "Sin descripción disponible.",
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
    rootCause: reporte.causa_raiz || null,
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
 * Mapea prioridad Django a label frontend.
 */
function mapPriorityFromApi(priority) {
  return PRIORITY_FROM_API[priority] || priority || "Sin prioridad";
}

/**
 * Mapea prioridad frontend a valor Django.
 */
function mapPriorityToApi(priority) {
  return PRIORITY_TO_API[priority] || priority;
}

/**
 * Mapea estado Django a label frontend.
 */
function mapStatusFromApi(status) {
  return STATUS_FROM_API[status] || status || "Sin estado";
}

/**
 * Mapea turno Django a label frontend.
 */
function mapShiftFromApi(shift) {
  return SHIFT_FROM_API[shift] || shift || "";
}

/**
 * Mapea turno frontend a valor Django.
 */
function mapShiftToApi(shift) {
  return SHIFT_TO_API[shift] || shift;
}

/**
 * Mapea área visible en frontend al ID real cargado en Django.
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
 */
function getFallbackAreaName(areaId) {
  const matchedEntry = Object.entries(AREA_ID_BY_LABEL).find(
    ([, id]) => id === areaId,
  );

  return matchedEntry?.[0] || "Sin área";
}

/**
 * Intenta extraer un mensaje legible de errores DRF.
 */
function getApiErrorMessage(responseData) {
  if (!responseData) return null;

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
 */
async function safelyReadJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
