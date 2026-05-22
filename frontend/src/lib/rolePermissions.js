const ROLES = {
  OPERATOR: "operador",
  SUPERVISOR: "supervisor",
  TECHNICIAN: "tecnico",
  MANAGER: "manager",
  ADMIN: "admin",
};

/**
 * Normaliza el rol recibido desde backend.
 */
export function normalizeRole(role) {
  return String(role || "").trim().toLowerCase();
}

/**
 * Indica si el usuario puede crear/reportar incidentes.
 */
export function canCreateIncident(user) {
  const role = normalizeRole(user?.role);

  return [
    ROLES.OPERATOR,
    ROLES.SUPERVISOR,
    ROLES.TECHNICIAN,
    ROLES.MANAGER,
    ROLES.ADMIN,
  ].includes(role);
}

/**
 * Indica si el usuario puede asignar técnicos.
 *
 * Flujo esperado:
 * - Supervisor asigna técnico.
 * - Manager/Admin tienen acceso amplio.
 */
export function canAssignIncident(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

/**
 * Indica si el usuario puede cerrar/resolver un incidente.
 *
 * Flujo esperado:
 * - Técnico asignado resuelve.
 * - Manager/Admin tienen acceso amplio.
 *
 * Nota: si backend todavía no habilita manager para resolver, el frontend
 * puede mostrar la acción, pero la API devolverá 403 hasta que backend alinee
 * permisos.
 */
export function canResolveIncident(user, incident) {
  const role = normalizeRole(user?.role);

  if ([ROLES.MANAGER, ROLES.ADMIN].includes(role)) {
    return true;
  }

  if (role !== ROLES.TECHNICIAN) {
    return false;
  }

  return String(user?.id) === String(incident?.assignedToId);
}

/**
 * Indica si el usuario puede acceder a vistas analíticas.
 */
export function canViewReports(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

/**
 * Devuelve un texto simple para explicar permisos insuficientes.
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