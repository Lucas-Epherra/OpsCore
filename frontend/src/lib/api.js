import { incidents } from "@/data/incidents";
import { getAccessToken } from "@/lib/authStorage";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

const AUTH_ERROR_MESSAGE =
  "No hay una sesión activa. Iniciá sesión nuevamente para consultar reportes.";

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
 * Si no existe sesión todavía, devolvemos la mock data para evitar romper
 * pantallas durante desarrollo. Cuando implementemos route protection, esta
 * función debería requerir sesión obligatoria.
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
 *
 * Este método queda conectado al backend, pero el formulario puede seguir
 * teniendo lógica local hasta que hagamos el PR específico de creación real.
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

    return mapReporteToIncident(responseData);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Asigna un técnico responsable a un incidente.
 *
 * Pendiente de conectar cuando backend confirme body exacto:
 * PATCH /api/reportes/:id/asignar/
 */
export async function assignTechnicianToIncident(incidentId, technicianData) {
  console.warn(
    "assignTechnicianToIncident todavía no persiste datos. Pendiente confirmar body de /reportes/:id/asignar/.",
    {
      incidentId,
      technicianData,
    },
  );

  return {
    incidentId,
    assignedTo: technicianData.name,
    status: "En proceso",
  };
}

/**
 * Resuelve/cierra un incidente.
 *
 * Pendiente de conectar cuando backend confirme body exacto:
 * PATCH /api/reportes/:id/resolver/
 */
export async function resolveIncident(incidentId, resolutionNote) {
  console.warn(
    "resolveIncident todavía no persiste datos. Pendiente confirmar body de /reportes/:id/resolver/.",
    {
      incidentId,
      resolutionNote,
    },
  );

  return {
    incidentId,
    status: "Cerrado",
    resolutionNote,
    resolvedAt: new Date().toISOString(),
  };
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
    id: String(reporte.id),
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
      reporte.asignado_a_nombre ||
      reporte.asignado_a?.nombre ||
      "Sin asignar",
    createdAt: reporte.fecha_reporte || reporte.createdAt || null,
    resolvedAt: reporte.fecha_resolucion || null,
    resolutionNote: reporte.solucion || "",
    history: reporte.historial || [],
    files: reporte.archivos || [],
    raw: reporte,
  };
}

/**
 * Adapta el payload actual del formulario frontend al body real de Django.
 */
function mapIncidentToReportePayload(incidentData) {
  return {
    titulo: incidentData.title,
    descripcion: incidentData.description,
    area: mapAreaToApiId(incidentData.area),
    prioridad: mapPriorityToApi(incidentData.priority),
    turno: mapShiftToApi(incidentData.shift),
    sector_ubicacion: incidentData.location,
    otro_tipo: incidentData.type || "",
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