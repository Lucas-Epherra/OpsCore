const API_URL = process.env.NEXT_PUBLIC_API_URL;

const LOGIN_ERROR_MESSAGE =
  "No se pudo iniciar sesión. Revisá tus credenciales e intentá nuevamente.";

const LOGOUT_ERROR_MESSAGE =
  "No se pudo cerrar sesión correctamente. Intentá nuevamente.";

const SESSION_ERROR_MESSAGE =
  "No se pudo validar la sesión actual. Iniciá sesión nuevamente.";

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

/**
 * Construye URLs de API sin slash final cuando se usa el proxy interno.
 *
 * Esto evita redirects 308 en Vercel para requests POST.
 *
 * Con proxy:
 * /api/backend/auth/login
 *
 * Con backend directo:
 * https://backend/api/auth/login/
 *
 * @param {string} path - Path relativo sin slash inicial.
 * @returns {string} URL final.
 */
function buildApiUrl(path) {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  const cleanBaseUrl = API_URL.replace(/\/$/, "");
  const cleanPath = path.replace(/^\/|\/$/g, "");
  const isInternalProxy = cleanBaseUrl.startsWith("/");

  return isInternalProxy
    ? `${cleanBaseUrl}/${cleanPath}`
    : `${cleanBaseUrl}/${cleanPath}/`;
}

/**
 * Ejecuta login real contra Django usando cookies HttpOnly.
 *
 * El backend setea las cookies de sesión. El frontend no guarda ni lee tokens.
 * Después del login se valida `auth/me` para confirmar que la cookie quedó activa.
 *
 * @param {{ email: string, password: string }} credentials - Credenciales del usuario.
 * @returns {Promise<{ user: { id: string, name: string, email: string, role: string, areaId: number | null, areaName: string | null } }>} Sesión normalizada.
 */
export async function loginUser({ email, password }) {
  try {
    const response = await fetch(buildApiUrl("auth/login"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(getApiErrorMessage(responseData, LOGIN_ERROR_MESSAGE));
    }

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error(
        "El login respondió correctamente, pero no se pudo validar la sesión. Cerrá sesión e intentá nuevamente.",
      );
    }

    return {
      user: currentUser,
    };
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Obtiene el usuario autenticado actual desde Django leyendo cookies HttpOnly.
 *
 * @returns {Promise<{ id: string, name: string, email: string, role: string, areaId: number | null, areaName: string | null } | null>} Usuario autenticado o null.
 */
export async function getCurrentUser() {
  try {
    const response = await fetch(buildApiUrl("auth/me"), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (response.status === 401 || response.status === 403) {
      return null;
    }

    if (!response.ok) {
      throw new Error(getApiErrorMessage(responseData, SESSION_ERROR_MESSAGE));
    }

    const user = responseData?.usuario || responseData?.user || responseData;

    if (!user?.id) {
      return null;
    }

    return normalizeAuthUser(user);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Cierra sesión contra Django.
 *
 * El backend debe limpiar las cookies HttpOnly.
 *
 * @returns {Promise<void>}
 */
export async function logoutUser() {
  try {
    const response = await fetch(buildApiUrl("auth/logout"), {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok && response.status !== 401 && response.status !== 403) {
      throw new Error(getApiErrorMessage(responseData, LOGOUT_ERROR_MESSAGE));
    }
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Normaliza el usuario de Django a un formato estable para frontend.
 *
 * @param {Record<string, unknown>} user - Usuario devuelto por Django.
 * @returns {{ id: string, name: string, email: string, role: string, areaId: number | null, areaName: string | null }} Usuario normalizado.
 */
function normalizeAuthUser(user) {
  return {
    id: String(user.id),
    name: user.nombre || user.name || user.username || "Usuario",
    email: user.email || "",
    role: user.rol || user.role || "",
    areaId: user.area_id ?? user.areaId ?? user.area ?? null,
    areaName: user.area_nombre ?? user.areaName ?? null,
  };
}

/**
 * Extrae un mensaje legible desde errores de Django/DRF.
 *
 * Soporta formatos comunes:
 * - { detail: "..." }
 * - { message: "..." }
 * - { mensaje: ["..."] }
 * - { error: ["..."] }
 * - { campo: ["..."] }
 *
 * @param {unknown} responseData - Body parseado de la respuesta.
 * @param {string} fallbackMessage - Mensaje por defecto.
 * @returns {string} Mensaje legible.
 */
function getApiErrorMessage(responseData, fallbackMessage) {
  if (!responseData) {
    return fallbackMessage;
  }

  if (typeof responseData === "string") {
    return responseData;
  }

  if (typeof responseData !== "object") {
    return fallbackMessage;
  }

  const preferredKeys = ["detail", "mensaje", "message", "error"];

  for (const key of preferredKeys) {
    const message = stringifyErrorValue(responseData[key]);

    if (message) {
      return message;
    }
  }

  const firstError = Object.entries(responseData)[0];

  if (!firstError) {
    return fallbackMessage;
  }

  const [field, value] = firstError;
  const message = stringifyErrorValue(value);

  if (!message) {
    return fallbackMessage;
  }

  return `${field}: ${message}`;
}

/**
 * Convierte un valor de error posible en string.
 *
 * @param {unknown} value - Valor recibido desde la API.
 * @returns {string} Mensaje convertido o string vacío.
 */
function stringifyErrorValue(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => stringifyErrorValue(item))
      .filter(Boolean)
      .join(" ");
  }

  if (typeof value === "object") {
    return Object.values(value)
      .map((item) => stringifyErrorValue(item))
      .filter(Boolean)
      .join(" ");
  }

  return String(value);
}

/**
 * Lee JSON de una respuesta HTTP sin romper si el body viene vacío.
 *
 * @param {Response} response - Respuesta HTTP.
 * @returns {Promise<unknown | null>} JSON parseado o null.
 */
async function safelyReadJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}