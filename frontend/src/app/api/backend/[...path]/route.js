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
  "content-length",
]);

const BLOCKED_FORWARD_HEADERS = new Set([
  "origin",
  "referer",
  "sec-fetch-site",
  "sec-fetch-mode",
  "sec-fetch-dest",
  "sec-ch-ua",
  "sec-ch-ua-mobile",
  "sec-ch-ua-platform",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-forwarded-for",
  "x-vercel-id",
  "x-real-ip",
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
 * bajo el dominio actual de Vercel.
 *
 * @param {string} cookie - Header Set-Cookie original.
 * @returns {string} Header Set-Cookie compatible con el proxy.
 */
function rewriteSetCookie(cookie) {
  let rewrittenCookie = cookie
    .replace(/;\s*Domain=[^;]+/gi, "")
    .replace(/;\s*Path=[^;]+/gi, "; Path=/")
    .replace(/;\s*SameSite=None/gi, "; SameSite=Lax")
    .replace(/;\s*SameSite=Strict/gi, "; SameSite=Lax");

  if (!/;\s*Path=/i.test(rewrittenCookie)) {
    rewrittenCookie += "; Path=/";
  }

  if (!/;\s*SameSite=/i.test(rewrittenCookie)) {
    rewrittenCookie += "; SameSite=Lax";
  }

  return rewrittenCookie;
}

/**
 * Construye la URL real del backend.
 *
 * La ruta pública del proxy se consume sin slash final:
 * /api/backend/auth/login
 *
 * El proxy reenvía a Django con slash final:
 * https://backend/api/auth/login/
 *
 * @param {Request} request - Request entrante desde el navegador.
 * @param {{ path?: string[] }} params - Segmentos dinámicos de ruta.
 * @returns {string} URL final hacia Render.
 */
function buildBackendUrl(request, params) {
  const path = params?.path?.join("/") || "";
  const search = new URL(request.url).search;
  const cleanBaseUrl = BACKEND_API_URL.replace(/\/$/, "");

  return `${cleanBaseUrl}/${path}/${search}`;
}

/**
 * Copia solo headers necesarios hacia Django.
 *
 * No reenviamos Origin/Referer/Sec-* porque el request real al backend
 * ahora lo hace Next desde servidor.
 *
 * @param {Request} request - Request entrante.
 * @returns {Headers} Headers para reenviar.
 */
function buildForwardHeaders(request) {
  const headers = new Headers();

  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  const cookie = request.headers.get("cookie");

  if (contentType) {
    headers.set("content-type", contentType);
  }

  if (accept) {
    headers.set("accept", accept);
  }

  if (cookie) {
    headers.set("cookie", cookie);
  }

  return headers;
}

/**
 * Copia headers seguros desde Django hacia el navegador.
 *
 * @param {Response} backendResponse - Respuesta de Django.
 * @returns {Headers} Headers filtrados.
 */
function buildResponseHeaders(backendResponse) {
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
    responseHeaders.append("set-cookie", rewriteSetCookie(cookie));
  });

  return responseHeaders;
}

/**
 * Proxy server-side hacia Django REST.
 *
 * Evita requests cross-site directos desde mobile hacia Render.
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

  const responseBody = await backendResponse.arrayBuffer();

  return new Response(responseBody, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: buildResponseHeaders(backendResponse),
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