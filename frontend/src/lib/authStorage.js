const AUTH_STORAGE_KEY = "opscore-auth-session";

/**
 * Verifica si el código está corriendo en navegador.
 *
 * @returns {boolean} True si existe window.
 */
function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Guarda únicamente datos no sensibles del usuario autenticado.
 *
 * Con cookies HttpOnly, los tokens no se guardan en localStorage.
 *
 * @param {{ user: { id: string, name: string, email: string, role: string, areaId?: number | null, areaName?: string | null } }} session - Sesión visual.
 * @param {{ notify?: boolean }} options - Opciones de notificación.
 * @returns {void}
 */
export function saveAuthSession({ user }, options = {}) {
  if (!isBrowser()) return;

  const { notify = true } = options;

  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      user,
    }),
  );

  if (notify) {
    notifyAuthUpdated();
  }
}

/**
 * Obtiene la sesión visual guardada localmente.
 *
 * @returns {{ user?: { id: string, name: string, email: string, role: string, areaId?: number | null, areaName?: string | null } } | null} Sesión local.
 */
export function getAuthSession() {
  if (!isBrowser()) return null;

  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
}

/**
 * Mantiene compatibilidad temporal con imports viejos.
 *
 * Con cookies HttpOnly, el frontend no lee credenciales sensibles.
 *
 * @returns {null} Siempre null.
 */
export function getAccessToken() {
  return null;
}

/**
 * Mantiene compatibilidad temporal con imports viejos.
 *
 * Con cookies HttpOnly, el frontend no lee credenciales sensibles.
 *
 * @returns {null} Siempre null.
 */
export function getRefreshToken() {
  return null;
}

/**
 * Obtiene el usuario cacheado para pintar UI.
 *
 * @returns {{ id: string, name: string, email: string, role: string, areaId?: number | null, areaName?: string | null } | null} Usuario local.
 */
export function getAuthUser() {
  const session = getAuthSession();

  return session?.user || null;
}

/**
 * Limpia la sesión visual local.
 *
 * No limpia cookies. Para eso debe usarse `logoutUser`.
 *
 * @param {{ notify?: boolean }} options - Opciones de notificación.
 * @returns {void}
 */
export function clearAuthSession(options = {}) {
  if (!isBrowser()) return;

  const { notify = true } = options;

  localStorage.removeItem(AUTH_STORAGE_KEY);

  if (notify) {
    notifyAuthUpdated();
  }
}

/**
 * Indica si existe un usuario cacheado localmente.
 *
 * No reemplaza la validación real contra `/api/auth/me/`.
 *
 * @returns {boolean} True si hay usuario local.
 */
export function hasAuthSession() {
  return Boolean(getAuthUser());
}

/**
 * Notifica a los componentes cliente que cambió el estado de sesión.
 *
 * @returns {void}
 */
export function notifyAuthUpdated() {
  if (!isBrowser()) return;

  window.dispatchEvent(new CustomEvent("opscore-auth-updated"));
}
