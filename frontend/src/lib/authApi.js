const API_URL = process.env.NEXT_PUBLIC_API_URL;

const LOGIN_ERROR_MESSAGE =
  "No se pudo iniciar sesión. Revisá tus credenciales e intentá nuevamente.";

const CONNECTION_ERROR_MESSAGE =
  "Error de conexión. No se pudo conectar con el servidor.";

/**
 * Ejecuta login real contra Django.
 *
 * Endpoint confirmado:
 * POST /api/auth/login/
 *
 * Body confirmado:
 * {
 *   email: string;
 *   password: string;
 * }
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
      cache: "no-store",
    });

    const responseData = await safelyReadJson(response);

    if (!response.ok) {
      throw new Error(
        responseData?.detail || responseData?.message || LOGIN_ERROR_MESSAGE,
      );
    }

    if (
      !responseData?.access ||
      !responseData?.refresh ||
      !responseData?.usuario
    ) {
      throw new Error(
        "La respuesta de autenticación no tiene el formato esperado.",
      );
    }

    return {
      access: responseData.access,
      refresh: responseData.refresh,
      user: normalizeAuthUser(responseData.usuario),
    };
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(CONNECTION_ERROR_MESSAGE);
    }

    throw error;
  }
}

/**
 * Normaliza el usuario de Django a un formato cómodo para frontend.
 */
function normalizeAuthUser(user) {
  return {
    id: String(user.id),
    name: user.nombre,
    email: user.email,
    role: user.rol,
    areaId: user.area_id,
    areaName: user.area_nombre,
  };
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