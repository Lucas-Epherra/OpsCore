const ROLES = {
  OPERATOR: "operador",
  SUPERVISOR: "supervisor",
  TECHNICIAN: "tecnico",
  MANAGER: "manager",
  ADMIN: "admin",
};

/**
 * Normaliza el rol recibido desde backend.
 *
 * El backend puede devolver valores con mayúsculas, espacios o tildes.
 *
 * @param {unknown} role - Rol recibido desde backend o storage.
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
 * Devuelve la ruta inicial esperada según el rol autenticado.
 *
 * Regla MVP:
 * - Operador reporta incidentes.
 * - Supervisor gestiona/asigna incidentes.
 * - Técnico revisa incidentes asignados.
 * - Manager inicia en dashboard operativo.
 * - Admin queda como fallback amplio.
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
 * Indica si el usuario puede crear/reportar incidentes.
 *
 * Flujo esperado:
 * - Operador reporta incidentes.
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
 * Flujo esperado:
 * - Supervisor asigna técnico.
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
 * Indica si el usuario puede cerrar/resolver un incidente.
 *
 * Flujo esperado:
 * - Técnico asignado resuelve.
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

  return String(user?.id) === String(incident?.assignedToId);
}

/**
 * Indica si el usuario puede acceder a vistas analíticas.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si puede ver reportes.
 */
export function canViewReports(user) {
  const role = normalizeRole(user?.role);

  return [ROLES.SUPERVISOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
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