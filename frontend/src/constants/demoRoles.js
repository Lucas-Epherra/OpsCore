export const DEMO_ROLES = {
  OPERATOR: "operator",
  SUPERVISOR: "supervisor",
  MANAGER: "manager",
  ADMIN: "admin",
};

export const DEMO_PERMISSIONS = {
  VIEW_DASHBOARD: "viewDashboard",
  VIEW_INCIDENTS: "viewIncidents",
  CREATE_INCIDENT: "createIncident",
  ASSIGN_INCIDENT: "assignIncident",
  CLOSE_INCIDENT: "closeIncident",
  VIEW_REPORTS: "viewReports",
};

export const demoRoleLabels = {
  [DEMO_ROLES.OPERATOR]: "Operador",
  [DEMO_ROLES.SUPERVISOR]: "Supervisor",
  [DEMO_ROLES.MANAGER]: "Manager",
  [DEMO_ROLES.ADMIN]: "Admin",
};

export const demoRoleOptions = [
  {
    id: DEMO_ROLES.OPERATOR,
    label: "Operador",
    description: "Carga reportes de incidentes desde planta.",
    helper: "Ideal para validar el flujo mobile-first.",
    href: "/incidents/new",
  },
  {
    id: DEMO_ROLES.SUPERVISOR,
    label: "Supervisor",
    description: "Revisa incidentes, asigna técnicos y cierra casos.",
    helper: "Ideal para validar gestión operativa.",
    href: "/incidents",
  },
  {
    id: DEMO_ROLES.MANAGER,
    label: "Manager",
    description: "Consulta dashboard, reportes y métricas iniciales.",
    helper: "Ideal para validar lectura ejecutiva.",
    href: "/reports",
  },
  {
    id: DEMO_ROLES.ADMIN,
    label: "Admin",
    description: "Accede a la demo completa del sistema.",
    helper: "Ideal para revisar el MVP completo.",
    href: "/dashboard",
  },
];

export const demoRolePermissions = {
  [DEMO_ROLES.OPERATOR]: [
    DEMO_PERMISSIONS.VIEW_DASHBOARD,
    DEMO_PERMISSIONS.VIEW_INCIDENTS,
    DEMO_PERMISSIONS.CREATE_INCIDENT,
  ],
  [DEMO_ROLES.SUPERVISOR]: [
    DEMO_PERMISSIONS.VIEW_DASHBOARD,
    DEMO_PERMISSIONS.VIEW_INCIDENTS,
    DEMO_PERMISSIONS.CREATE_INCIDENT,
    DEMO_PERMISSIONS.ASSIGN_INCIDENT,
    DEMO_PERMISSIONS.CLOSE_INCIDENT,
    DEMO_PERMISSIONS.VIEW_REPORTS,
  ],
  [DEMO_ROLES.MANAGER]: [
    DEMO_PERMISSIONS.VIEW_DASHBOARD,
    DEMO_PERMISSIONS.VIEW_INCIDENTS,
    DEMO_PERMISSIONS.VIEW_REPORTS,
  ],
  [DEMO_ROLES.ADMIN]: Object.values(DEMO_PERMISSIONS),
};

/**
 * Verifica si un rol demo tiene un permiso específico.
 */
export function canDemoRole(role, permission) {
  return Boolean(demoRolePermissions[role]?.includes(permission));
}

/**
 * Devuelve el label visible de un rol demo.
 */
export function getDemoRoleLabel(role) {
  return demoRoleLabels[role] || "Sin rol";
}