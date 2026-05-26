"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getCurrentUser } from "@/lib/authApi";
import { clearAuthSession, saveAuthSession } from "@/lib/authStorage";

const AUTH_ROUTE_STATUS = {
  CHECKING: "checking",
  PUBLIC: "public",
  AUTHENTICATED: "authenticated",
  UNAUTHENTICATED: "unauthenticated",
};

const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/incidents",
  "/reports",
];

/**
 * Normaliza una ruta eliminando barras finales innecesarias.
 *
 * @param {string | null} pathname - Ruta actual.
 * @returns {string} Ruta normalizada.
 */
function normalizePathname(pathname) {
  if (!pathname) return "/";

  const normalizedPathname = pathname.replace(/\/+$/, "");

  return normalizedPathname || "/";
}

/**
 * Determina si una ruta requiere sesión autenticada.
 *
 * Protege:
 * - /dashboard
 * - /incidents
 * - /incidents/[id]
 * - /incidents/new
 * - /reports
 *
 * @param {string | null} pathname - Ruta actual.
 * @returns {boolean} True si la ruta es privada.
 */
function isProtectedRoute(pathname) {
  const normalizedPathname = normalizePathname(pathname);

  return PROTECTED_ROUTE_PREFIXES.some((routePrefix) => {
    return (
      normalizedPathname === routePrefix ||
      normalizedPathname.startsWith(`${routePrefix}/`)
    );
  });
}

/**
 * Estado visual mientras se valida la sesión.
 *
 * @returns {JSX.Element} Fallback accesible de validación.
 */
function AuthRouteFallback() {
  return (
    <section
      className="empty-state min-h-[55vh]"
      aria-live="polite"
      aria-busy="true"
    >
      <p className="page-eyebrow">Sesión</p>

      <h1 className="page-title">Validando acceso</h1>

      <p className="page-description">
        Estamos verificando tu sesión antes de mostrar esta vista.
      </p>
    </section>
  );
}

/**
 * Protege rutas privadas validando la sesión real contra Django.
 *
 * Se usa como Client Guard porque la cookie HttpOnly pertenece al dominio del
 * backend Render. Middleware de Next/Vercel no puede leer esa cookie si no se
 * implementa un BFF o cookies propias del dominio frontend.
 *
 * @param {{ children: React.ReactNode }} props - Contenido de la ruta.
 * @returns {JSX.Element | React.ReactNode} Contenido protegido o fallback.
 */
export default function AuthRouteGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [routeStatus, setRouteStatus] = useState(AUTH_ROUTE_STATUS.CHECKING);

  const shouldProtectRoute = useMemo(() => {
    return isProtectedRoute(pathname);
  }, [pathname]);

  useEffect(() => {
    let isMounted = true;

    /**
     * Valida la sesión actual contra `/api/auth/me/`.
     *
     * @returns {Promise<void>}
     */
    async function validateCurrentSession() {
      if (!shouldProtectRoute) {
        setRouteStatus(AUTH_ROUTE_STATUS.PUBLIC);
        return;
      }

      setRouteStatus(AUTH_ROUTE_STATUS.CHECKING);

      try {
        const currentUser = await getCurrentUser();

        if (!isMounted) return;

        if (!currentUser) {
          clearAuthSession({
            notify: false,
          });

          setRouteStatus(AUTH_ROUTE_STATUS.UNAUTHENTICATED);
          router.replace("/");
          return;
        }

        saveAuthSession(
          {
            user: currentUser,
          },
          {
            notify: false,
          },
        );

        setRouteStatus(AUTH_ROUTE_STATUS.AUTHENTICATED);
      } catch {
        if (!isMounted) return;

        clearAuthSession({
          notify: false,
        });

        setRouteStatus(AUTH_ROUTE_STATUS.UNAUTHENTICATED);
        router.replace("/");
      }
    }

    validateCurrentSession();

    return () => {
      isMounted = false;
    };
  }, [router, shouldProtectRoute]);

  if (!shouldProtectRoute || routeStatus === AUTH_ROUTE_STATUS.PUBLIC) {
    return children;
  }

  if (routeStatus !== AUTH_ROUTE_STATUS.AUTHENTICATED) {
    return <AuthRouteFallback />;
  }

  return children;
}