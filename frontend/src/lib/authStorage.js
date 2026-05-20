const AUTH_STORAGE_KEY = "opscore-auth-session";

/**
 * Verifica si el código está corriendo en navegador.
 */
function isBrowser() {
  return typeof window !== "undefined";
}

/**
 * Guarda la sesión autenticada devuelta por Django.
 *
 * Para el MVP usamos localStorage. No es la opción más segura para producción,
 * pero permite avanzar con integración real mientras backend define la estrategia final.
 */
export function saveAuthSession({ access, refresh, user }) {
  if (!isBrowser()) return;

  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({
      access,
      refresh,
      user,
    }),
  );

  window.dispatchEvent(new CustomEvent("opscore-auth-updated"));
}

/**
 * Obtiene la sesión guardada.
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
 * Obtiene el access token actual.
 */
export function getAccessToken() {
  const session = getAuthSession();

  return session?.access || null;
}

/**
 * Obtiene el refresh token actual.
 */
export function getRefreshToken() {
  const session = getAuthSession();

  return session?.refresh || null;
}

/**
 * Obtiene el usuario autenticado actual.
 */
export function getAuthUser() {
  const session = getAuthSession();

  return session?.user || null;
}

/**
 * Elimina la sesión local.
 */
export function clearAuthSession() {
  if (!isBrowser()) return;

  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("opscore-auth-updated"));
}

/**
 * Indica si existe una sesión local.
 */
export function hasAuthSession() {
  return Boolean(getAccessToken());
}