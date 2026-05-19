import { DEMO_ROLES } from "@/constants/demoRoles";

const DEMO_ROLE_STORAGE_KEY = "opscore-demo-role";

export const DEFAULT_DEMO_ROLE = DEMO_ROLES.OPERATOR;

/**
 * Verifica si el código está corriendo en navegador.
 */
function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Obtiene el rol demo activo.
 *
 * Este rol solo sirve para simular la experiencia del MVP.
 * No representa autenticación ni autorización real.
 */
export function getDemoRole() {
  if (!isBrowser()) return DEFAULT_DEMO_ROLE;

  return localStorage.getItem(DEMO_ROLE_STORAGE_KEY) || DEFAULT_DEMO_ROLE;
}

/**
 * Guarda el rol demo seleccionado por el usuario.
 */
export function saveDemoRole(role) {
  if (!isBrowser()) return;

  localStorage.setItem(DEMO_ROLE_STORAGE_KEY, role);

  window.dispatchEvent(
    new CustomEvent("opscore-demo-role-updated", {
      detail: {
        role,
      },
    }),
  );
}

/**
 * Elimina el rol demo guardado.
 */
export function clearDemoRole() {
  if (!isBrowser()) return;

  localStorage.removeItem(DEMO_ROLE_STORAGE_KEY);

  window.dispatchEvent(new CustomEvent("opscore-demo-role-updated"));
}