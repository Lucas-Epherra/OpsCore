import { incidents } from "@/data/incidents";
import {
  getAllMergedIncidents,
  getCreatedIncidents,
  notifyIncidentUpdated,
  saveCreatedIncidents,
  saveIncidentAssignment,
  saveIncidentResolution,
} from "@/lib/incidentStorage";

const INCIDENTS_ENDPOINT = "/api/incidents";

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo registrar el incidente. Revisá tu conexión e intentá nuevamente.";

const DEFAULT_CREATE_INCIDENT_ERROR =
  "No se pudo registrar el incidente. Intentá nuevamente.";

/**
 * Capa temporal de acceso a datos de incidentes.
 *
 * Esta capa funciona como fachada entre la UI y la fuente de datos actual.
 * Mientras no exista backend real, combina mock data, incidentes creados
 * localmente y actualizaciones guardadas en localStorage.
 *
 * Cuando Django esté disponible, esta capa debería ser el único lugar a adaptar
 * para consumir endpoints reales sin modificar componentes visuales.
 */

/**
 * Obtiene todos los incidentes visibles para la aplicación.
 *
 * Actualmente combina:
 * - incidentes mock de src/data/incidents.js,
 * - incidentes creados localmente,
 * - cambios locales de asignación o cierre.
 *
 * Futuro endpoint esperado:
 * GET /api/incidents
 */
export async function getIncidents() {
  return getAllMergedIncidents(incidents);
}

/**
 * Obtiene un incidente específico por ID desde la lista mergeada.
 *
 * Esto permite encontrar tanto incidentes mock como incidentes creados
 * localmente desde el formulario.
 *
 * Futuro endpoint esperado:
 * GET /api/incidents/:id
 */
export async function getIncidentById(id) {
  const mergedIncidents = getAllMergedIncidents(incidents);

  return mergedIncidents.find((incident) => incident.id === id) || null;
}

/**
 * Crea un nuevo incidente usando una petición HTTP real.
 *
 * La ruta interna /api/incidents simula el futuro backend y permite validar
 * escenarios reales como errores de red, servidor u offline.
 *
 * Si la petición responde correctamente, el incidente devuelto se persiste
 * localmente para que aparezca en listado, dashboard y reportes.
 *
 * Futuro endpoint esperado:
 * POST /api/incidents
 */
export async function createIncident(incidentData) {
  try {
    const response = await fetch(INCIDENTS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(incidentData),
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(responseData?.message || DEFAULT_CREATE_INCIDENT_ERROR);
    }

    if (!responseData?.incident) {
      throw new Error(DEFAULT_CREATE_INCIDENT_ERROR);
    }

    return persistCreatedIncident(responseData.incident);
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
 * Actualmente persiste el cambio en localStorage mediante incidentStorage.
 * Cuando exista backend real, esta función debería migrar a:
 *
 * PATCH /api/incidents/:id/assign
 */
export async function assignTechnicianToIncident(incidentId, technicianData) {
  if (!incidentId) {
    throw new Error("No se pudo identificar el incidente.");
  }

  if (!technicianData?.name) {
    throw new Error("No se pudo identificar el técnico seleccionado.");
  }

  return saveIncidentAssignment({
    incidentId,
    assignedTo: technicianData.name,
  });
}

/**
 * Cierra un incidente con una nota de resolución.
 *
 * Actualmente persiste el cambio en localStorage mediante incidentStorage.
 * Cuando exista backend real, esta función debería migrar a:
 *
 * PATCH /api/incidents/:id/close
 */
export async function closeIncident(incidentId, resolutionNote) {
  const cleanResolutionNote = resolutionNote?.trim();

  if (!incidentId) {
    throw new Error("No se pudo identificar el incidente.");
  }

  if (!cleanResolutionNote) {
    throw new Error("La nota de resolución es obligatoria.");
  }

  return saveIncidentResolution({
    incidentId,
    resolutionNote: cleanResolutionNote,
  });
}

/**
 * Persiste localmente el incidente creado por la ruta API temporal.
 *
 * Guardamos el incidente retornado por la API simulada para evitar generar
 * un segundo ID local desde el formulario y mantener una única fuente de verdad.
 */
function persistCreatedIncident(incident) {
  const createdIncidents = getCreatedIncidents();

  const incidentToPersist = {
    ...incident,
    isLocalOnly: true,
  };

  const nextCreatedIncidents = [
    incidentToPersist,
    ...createdIncidents.filter(
      (createdIncident) => createdIncident.id !== incidentToPersist.id,
    ),
  ];

  saveCreatedIncidents(nextCreatedIncidents);
  notifyIncidentUpdated(incidentToPersist.id);

  return incidentToPersist;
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