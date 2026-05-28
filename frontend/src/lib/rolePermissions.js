const ROLES = {
  OPERATOR: "operador",
  SUPERVISOR: "supervisor",
  TECHNICIAN: "tecnico",
  MANAGER: "manager",
  ADMIN: "admin",
};

/**
 * Normaliza texto para comparar roles sin depender de tildes,
 * mayúsculas o espacios.
 *
 * @param {unknown} role - Rol recibido desde backend.
 * @returns {string} Rol normalizado.
 */
export function normalizeRole(role) {
  return String(role || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Normaliza valores genéricos para comparar IDs, emails y campos relacionados.
 *
 * @param {unknown} value - Valor recibido.
 * @returns {string} Valor normalizado.
 */
function normalizeComparableValue(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Devuelve la ruta inicial esperada según el rol autenticado.
 *
 * Regla MVP:
 * - Operador reporta incidentes.
 * - Supervisor gestiona/asigna incidentes.
 * - Técnico revisa incidentes asignados.
 * - Manager inicia en dashboard operativo.
 * - Admin queda como fallback amplio si existe en el futuro.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {string} Ruta inicial.
 */
export function getDefaultRouteByRole(user) {
  const role = normalizeRole(user?.role);

  const routesByRole = {
    [ROLES.OPERATOR]: "/incidents/new",
    [ROLES.SUPERVISOR]: "/incidents",
    [ROLES.TECHNICIAN]: "/incidents",
    [ROLES.MANAGER]: "/dashboard",
    [ROLES.ADMIN]: "/dashboard",
  };

  return routesByRole[role] || "/dashboard";
}

/**
 * Indica si el usuario puede acceder al dashboard.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede ver dashboard.
 */
export function canViewDashboard(user) {
  const role = normalizeRole(user?.role);

  return [
    ROLES.SUPERVISOR,
    ROLES.TECHNICIAN,
    ROLES.MANAGER,
    ROLES.ADMIN,
  ].includes(role);
}

/**
 * Indica si el usuario puede acceder al listado de incidentes.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede ver listado.
 */
export function canViewIncidents(user) {
  const role = normalizeRole(user?.role);

  return [
    ROLES.SUPERVISOR,
    ROLES.TECHNICIAN,
    ROLES.MANAGER,
    ROLES.ADMIN,
  ].includes(role);
}

/**
 * Indica si el usuario puede crear/reportar incidentes.
 *
 * Regla estricta:
 * - Operador reporta.
 * - Admin mantiene acceso amplio si existe en el futuro.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede crear incidentes.
 */
export function canCreateIncident(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.OPERATOR, ROLES.ADMIN].includes(role);
}

/**
 * Indica si el usuario puede asignar técnicos.
 *
 * Regla estricta:
 * - Supervisor asigna.
 * - Admin mantiene acceso amplio si existe en el futuro.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede asignar incidentes.
 */
export function canAssignIncident(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.SUPERVISOR, ROLES.ADMIN].includes(role);
}

/**
 * Extrae IDs comparables del usuario autenticado.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {string[]} IDs comparables.
 */
function getUserComparableIds(user) {
  return [user?.id, user?.pk, user?.user_id, user?.userId]
    .map(normalizeComparableValue)
    .filter(Boolean);
}

/**
 * Extrae emails comparables del usuario autenticado.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {string[]} Emails comparables.
 */
function getUserComparableEmails(user) {
  return [user?.email].map(normalizeComparableValue).filter(Boolean);
}

/**
 * Extrae IDs comparables del técnico asignado al incidente.
 *
 * Contempla tanto el modelo normalizado del frontend como el objeto `raw`
 * devuelto por Django.
 *
 * @param {Record<string, unknown> | null | undefined} incident - Incidente.
 * @returns {string[]} IDs comparables.
 */
function getIncidentAssignedComparableIds(incident) {
  const raw = incident?.raw || {};

  return [
    incident?.assignedToId,
    incident?.asignado_a,
    incident?.assigned_to,
    incident?.technicianId,
    raw?.asignado_a,
    raw?.assigned_to,
    raw?.tecnico_asignado,
    raw?.technician,
    raw?.asignado_a?.id,
    raw?.asignado_a?.pk,
    raw?.assigned_to?.id,
    raw?.assigned_to?.pk,
    raw?.tecnico_asignado?.id,
    raw?.technician?.id,
  ]
    .map(normalizeComparableValue)
    .filter(Boolean);
}

/**
 * Extrae emails comparables del técnico asignado al incidente.
 *
 * @param {Record<string, unknown> | null | undefined} incident - Incidente.
 * @returns {string[]} Emails comparables.
 */
function getIncidentAssignedComparableEmails(incident) {
  const raw = incident?.raw || {};

  return [
    incident?.assignedToEmail,
    incident?.assigned_to_email,
    incident?.technicianEmail,
    raw?.asignado_a?.email,
    raw?.assigned_to?.email,
    raw?.tecnico_asignado?.email,
    raw?.technician?.email,
  ]
    .map(normalizeComparableValue)
    .filter(Boolean);
}

/**
 * Determina si el incidente está asignado al usuario actual.
 *
 * La comparación es intencionalmente estricta:
 * - ID contra ID.
 * - Email contra email.
 *
 * No se compara por nombre visible porque valores genéricos como "tecnico"
 * pueden hacer que el usuario vea incidentes ajenos.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @param {Record<string, unknown> | null | undefined} incident - Incidente.
 * @returns {boolean} True si el incidente pertenece al usuario.
 */
export function isIncidentAssignedToUser(user, incident) {
  const userIds = getUserComparableIds(user);
  const assignedIds = getIncidentAssignedComparableIds(incident);

  const hasMatchingId =
    userIds.length > 0 &&
    assignedIds.length > 0 &&
    userIds.some((userId) => assignedIds.includes(userId));

  if (hasMatchingId) {
    return true;
  }

  const userEmails = getUserComparableEmails(user);
  const assignedEmails = getIncidentAssignedComparableEmails(incident);

  return (
    userEmails.length > 0 &&
    assignedEmails.length > 0 &&
    userEmails.some((email) => assignedEmails.includes(email))
  );
}

/**
 * Indica si el usuario puede cerrar/resolver un incidente.
 *
 * Regla estricta:
 * - Técnico solo puede cerrar incidentes asignados a él.
 * - Admin mantiene acceso amplio si existe en el futuro.
 *
 * @param {{ id?: string | number, role?: string } | null | undefined} user - Usuario autenticado.
 * @param {{ assignedToId?: string | number } | null | undefined} incident - Incidente.
 * @returns {boolean} True si puede cerrar el incidente.
 */
export function canResolveIncident(user, incident) {
  const role = normalizeRole(user?.role);

  if (role === ROLES.ADMIN) {
    return true;
  }

  if (role !== ROLES.TECHNICIAN) {
    return false;
  }

  return isIncidentAssignedToUser(user, incident);
}

/**
 * Indica si el usuario puede acceder a reportes analíticos.
 *
 * Regla estricta:
 * - Manager accede a reportes.
 * - Admin mantiene acceso amplio si existe en el futuro.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede ver reportes.
 */
export function canViewReports(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

/**
 * Determina si un incidente puede ser visible para el usuario en UI.
 *
 * Nota: esto es defensa visual frontend. La autorización real debería vivir
 * también en backend.
 *
 * @param {{ id?: string | number, role?: string } | null | undefined} user - Usuario autenticado.
 * @param {{ assignedToId?: string | number } | null | undefined} incident - Incidente.
 * @returns {boolean} True si puede visualizarlo en frontend.
 */
export function canViewIncident(user, incident) {
  const role = normalizeRole(user?.role);

  if ([ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.ADMIN].includes(role)) {
    return true;
  }

  if (role === ROLES.TECHNICIAN) {
    return isIncidentAssignedToUser(user, incident);
  }

  return false;
}

/**
 * Filtra incidentes según el rol autenticado.
 *
 * @param {Array<Record<string, unknown>>} incidents - Incidentes normalizados.
 * @param {{ id?: string | number, role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {Array<Record<string, unknown>>} Incidentes visibles.
 */
export function filterIncidentsByRole(incidents, user) {
  if (!Array.isArray(incidents)) {
    return [];
  }

  return incidents.filter((incident) => canViewIncident(user, incident));
}

/**
 * Devuelve un texto simple para explicar permisos insuficientes.
 *
 * @param {unknown} role - Rol recibido.
 * @returns {string} Label legible.
 */
export function getRoleLabel(role) {
  const normalizedRole = normalizeRole(role);

  const labels = {
    [ROLES.OPERATOR]: "Operador",
    [ROLES.SUPERVISOR]: "Supervisor",
    [ROLES.TECHNICIAN]: "Técnico",
    [ROLES.MANAGER]: "Manager",
    [ROLES.ADMIN]: "Admin",
  };

  return labels[normalizedRole] || "Sin rol";
}