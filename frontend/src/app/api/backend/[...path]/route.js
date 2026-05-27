const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  "https://s04-26-equipo-19-web-app-development.onrender.com/api";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
]);

/**
 * Divide headers Set-Cookie combinados sin romper fechas Expires.
 *
 * @param {string | null} header - Header Set-Cookie posiblemente combinado.
 * @returns {string[]} Cookies individuales.
 */
function splitSetCookieHeader(header) {
  if (!header) return [];

  return header.split(/,(?=\s*[^;,]+=)/g).map((cookie) => cookie.trim());
}

/**
 * Reescribe cookies del backend para que el navegador las guarde
 * bajo el dominio de Vercel en vez del dominio de Render.
 *
 * @param {string} cookie - Header Set-Cookie original.
 * @returns {string} Header Set-Cookie compatible con el proxy.
 */
function rewriteSetCookie(cookie) {
  return cookie
    .replace(/;\s*Domain=[^;]+/gi, "")
    .replace(/;\s*Path=[^;]+/gi, "; Path=/");
}

/**
 * Construye la URL real del backend a partir del catch-all route.
 *
 * @param {Request} request - Request entrante desde el navegador.
 * @param {{ path?: string[] }} params - Segmentos dinámicos de ruta.
 * @returns {string} URL final hacia Render.
 */
function buildBackendUrl(request, params) {
  const path = params?.path?.join("/") || "";
  const search = new URL(request.url).search;

  return `${BACKEND_API_URL.replace(/\/$/, "")}/${path}/${search}`;
}

/**
 * Copia headers seguros del request original hacia el backend.
 *
 * @param {Request} request - Request entrante.
 * @returns {Headers} Headers para reenviar.
 */
function buildForwardHeaders(request) {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();

    if (HOP_BY_HOP_HEADERS.has(normalizedKey)) {
      return;
    }

    headers.set(key, value);
  });

  return headers;
}

/**
 * Proxy server-side hacia Django REST.
 *
 * Evita que el navegador haga requests cross-site directos a Render.
 * Esto mejora compatibilidad mobile con cookies HttpOnly.
 *
 * @param {Request} request - Request entrante.
 * @param {{ params: Promise<{ path?: string[] }> | { path?: string[] } }} context - Contexto de ruta.
 * @returns {Promise<Response>} Respuesta proxy.
 */
async function proxyRequest(request, context) {
  const params = await context.params;
  const method = request.method;
  const backendUrl = buildBackendUrl(request, params);
  const headers = buildForwardHeaders(request);

  const hasBody = !["GET", "HEAD"].includes(method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const backendResponse = await fetch(backendUrl, {
    method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers();

  backendResponse.headers.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();

    if (
      HOP_BY_HOP_HEADERS.has(normalizedKey) ||
      normalizedKey === "set-cookie" ||
      normalizedKey === "content-encoding"
    ) {
      return;
    }

    responseHeaders.set(key, value);
  });

  const getSetCookie = backendResponse.headers.getSetCookie?.bind(
    backendResponse.headers,
  );

  const cookies = getSetCookie
    ? getSetCookie()
    : splitSetCookieHeader(backendResponse.headers.get("set-cookie"));

  cookies.forEach((cookie) => {
    responseHeaders.append("Set-Cookie", rewriteSetCookie(cookie));
  });

  const responseBody = await backendResponse.arrayBuffer();

  return new Response(responseBody, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: responseHeaders,
  });
}

export async function GET(request, context) {
  return proxyRequest(request, context);
}

export async function POST(request, context) {
  return proxyRequest(request, context);
}

export async function PATCH(request, context) {
  return proxyRequest(request, context);
}

export async function PUT(request, context) {
  return proxyRequest(request, context);
}

export async function DELETE(request, context) {
  return proxyRequest(request, context);
}

export async function OPTIONS(request, context) {
  return proxyRequest(request, context);
}