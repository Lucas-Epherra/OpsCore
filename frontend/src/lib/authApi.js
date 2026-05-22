const API_URL = process.env.NEXT_PUBLIC_API_URL;

const LOGIN_ERROR_MESSAGE =
  "No se pudo iniciar sesión. Revisá tus credenciales e intentá nuevamente.";

const LOGOUT_ERROR_MESSAGE =
  "No se pudo cerrar sesión correctamente. Intentá nuevamente.";

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

/**
 * Ejecuta login real contra Django usando cookies HttpOnly.
 *
 * El backend debe setear las cookies `access` y `refresh`.
 * El frontend no guarda tokens ni los lee.
 *
 * Endpoint:
 * POST /api/auth/login/
 *
 * @param {{ email: string, password: string }} credentials - Credenciales del usuario.
 * @returns {Promise<{ user: { id: string, name: string, email: string, role: string, areaId: number | null, areaName: string | null } }>} Sesión normalizada.
 */
export async function loginUser({ email, password }) {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  try {
    const response = await fetch(`${API_URL}/auth/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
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
      throw new Error(
        responseData?.detail || responseData?.message || LOGIN_ERROR_MESSAGE,
      );
    }

    const userFromLogin = responseData?.usuario || responseData?.user;

    if (userFromLogin) {
      return {
        user: normalizeAuthUser(userFromLogin),
      };
    }

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      throw new Error("No se pudo obtener el usuario autenticado.");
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
 * Endpoint:
 * GET /api/auth/me/
 *
 * @returns {Promise<{ id: string, name: string, email: string, role: string, areaId: number | null, areaName: string | null } | null>} Usuario autenticado o null.
 */
export async function getCurrentUser() {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  try {
    const response = await fetch(`${API_URL}/auth/me/`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (response.status === 401 || response.status === 403) {
      return null;
    }

    if (!response.ok) {
      throw new Error(
        responseData?.detail ||
          responseData?.message ||
          "No se pudo obtener la sesión actual.",
      );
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
 * Endpoint:
 * POST /api/auth/logout/
 *
 * @returns {Promise<void>}
 */
export async function logoutUser() {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

  try {
    const response = await fetch(`${API_URL}/auth/logout/`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok && response.status !== 401 && response.status !== 403) {
      throw new Error(
        responseData?.detail || responseData?.message || LOGOUT_ERROR_MESSAGE,
      );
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