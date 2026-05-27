"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

import AuthSessionBadge from "@/components/auth/AuthSessionBadge";
import LogoutButton from "@/components/auth/LogoutButton";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  canViewReports,
  getRoleLabel,
  normalizeRole,
} from "@/lib/rolePermissions";

const NAV_PERMISSIONS = {
  ALL_AUTHENTICATED: "all_authenticated",
  CREATE_INCIDENT: "create_incident",
  VIEW_REPORTS: "view_reports",
};

const CREATE_INCIDENT_ROUTE_ROLES = ["operador", "admin"];

/**
 * Items de navegación disponibles en mobile/tablet.
 *
 * La visibilidad final depende del rol autenticado.
 */
const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    description: "Resumen operativo",
    permission: NAV_PERMISSIONS.ALL_AUTHENTICATED,
  },
  {
    label: "Incidentes",
    href: "/incidents",
    description: "Listado y seguimiento",
    permission: NAV_PERMISSIONS.ALL_AUTHENTICATED,
  },
  {
    label: "Reportar incidente",
    href: "/incidents/new",
    description: "Nuevo reporte operativo",
    permission: NAV_PERMISSIONS.CREATE_INCIDENT,
  },
  {
    label: "Reportes",
    href: "/reports",
    description: "Causas y métricas",
    permission: NAV_PERMISSIONS.VIEW_REPORTS,
  },
];

/**
 * Determina qué item debe marcarse como activo.
 *
 * @param {string} pathname - Ruta actual.
 * @param {string} href - Ruta del item.
 * @returns {boolean} True si el item está activo.
 */
function isNavItemActive(pathname, href) {
  const normalizedPathname = pathname.replace(/\/$/, "");

  if (href === "/dashboard") {
    return normalizedPathname === "/dashboard";
  }

  if (href === "/incidents/new") {
    return normalizedPathname === "/incidents/new";
  }

  if (href === "/incidents") {
    return (
      normalizedPathname === "/incidents" ||
      (normalizedPathname.startsWith("/incidents/") &&
        normalizedPathname !== "/incidents/new")
    );
  }

  if (href === "/reports") {
    return (
      normalizedPathname === "/reports" ||
      normalizedPathname.startsWith("/reports/")
    );
  }

  return normalizedPathname === href;
}

/**
 * Determina si el usuario puede ver el acceso de creación.
 *
 * @param {{ role?: string } | null} user - Usuario autenticado.
 * @returns {boolean} True si puede ver el link.
 */
function canViewCreateIncidentRoute(user) {
  const role = normalizeRole(user?.role);

  return CREATE_INCIDENT_ROUTE_ROLES.includes(role);
}

/**
 * Determina si un item debe mostrarse según el rol autenticado.
 *
 * @param {{ permission: string }} item - Item de navegación.
 * @param {{ role?: string } | null} user - Usuario autenticado.
 * @returns {boolean} True si el item debe mostrarse.
 */
function canViewNavItem(item, user) {
  if (!user) return false;

  if (item.permission === NAV_PERMISSIONS.ALL_AUTHENTICATED) {
    return true;
  }

  if (item.permission === NAV_PERMISSIONS.CREATE_INCIDENT) {
    return canViewCreateIncidentRoute(user);
  }

  if (item.permission === NAV_PERMISSIONS.VIEW_REPORTS) {
    return canViewReports(user);
  }

  return false;
}

/**
 * Menú mobile/tablet para reemplazar al Sidebar cuando este se oculta.
 *
 * Mantiene acceso a identidad de sesión, navegación por rol y logout
 * sin romper el layout responsive.
 *
 * @returns {JSX.Element} Menú hamburguesa con drawer lateral.
 */
export default function MobileNavigation() {
  const pathname = usePathname();
  const drawerId = useId();
  const authSession = useAuthSession();

  const [isOpen, setIsOpen] = useState(false);

  const user = authSession?.user || null;
  const hasActiveSession = Boolean(user);

  const visibleNavItems = navItems.filter((item) => {
    return canViewNavItem(item, user);
  });

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-(--border-muted) bg-(--surface-soft) text-(--text-primary) shadow-sm transition hover:bg-(--surface-muted) focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)]"
        aria-label={isOpen ? "Cerrar menú principal" : "Abrir menú principal"}
        aria-expanded={isOpen}
        aria-controls={drawerId}
        onClick={() => setIsOpen((currentValue) => !currentValue)}
      >
        <span className="sr-only">
          {isOpen ? "Cerrar menú principal" : "Abrir menú principal"}
        </span>

        {isOpen ? (
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-80 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
            aria-label="Cerrar menú principal"
            onClick={() => setIsOpen(false)}
          />

          <aside
            id={drawerId}
            className="absolute right-0 top-0 flex h-full w-[min(22rem,calc(100vw-2rem))] flex-col overflow-y-auto border-l border-(--border-muted) bg-(--surface) p-4 shadow-2xl"
            aria-label="Menú principal mobile"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-black text-(--text-primary)">
                  OpsCore
                </p>

                <p className="mt-1 text-sm text-(--text-muted)">
                  Incident Management
                </p>
              </div>

              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-(--border-muted) bg-(--surface-soft) text-(--text-primary) transition hover:bg-(--surface-muted) focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)]"
                aria-label="Cerrar menú principal"
                onClick={() => setIsOpen(false)}
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-5 rounded-md border border-(--border-muted) bg-(--surface-soft) px-3 py-2">
              <p className="flex items-center gap-2 text-sm font-bold text-(--text-secondary)">
                <span
                  className="h-2 w-2 rounded-full bg-(--status-resolved)"
                  aria-hidden="true"
                />
                MVP operativo
              </p>
            </div>

            <div className="mt-4 rounded-md border border-(--border-muted) bg-(--surface) p-3">
              {authSession.isLoading ? (
                <p className="text-sm font-bold text-(--text-secondary)">
                  Validando sesión...
                </p>
              ) : null}

              {!authSession.isLoading && !hasActiveSession ? (
                <p className="text-sm font-bold text-(--text-secondary)">
                  Iniciá sesión para ver tu navegación.
                </p>
              ) : null}

              {hasActiveSession ? (
                <div className="space-y-3">
                  <AuthSessionBadge />

                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-(--text-muted)">
                    Rol activo: {getRoleLabel(user?.role)}
                  </p>
                </div>
              ) : null}
            </div>

            <nav className="mt-5" aria-label="Navegación principal mobile">
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-(--text-muted)">
                Navegación
              </p>

              {hasActiveSession ? (
                <ul className="grid gap-2">
                  {visibleNavItems.map((item) => {
                    const isActive = isNavItemActive(pathname, item.href);

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          className={`block rounded-md border px-4 py-3 transition focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)] ${
                            isActive
                              ? "border-(--brand-accent) bg-(--surface-muted)"
                              : "border-(--border-muted) bg-(--surface-soft) hover:border-(--brand-accent)"
                          }`}
                        >
                          <span className="block text-sm font-black text-(--text-primary)">
                            {item.label}
                          </span>

                          <span className="mt-1 block text-xs leading-5 text-(--text-muted)">
                            {item.description}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {hasActiveSession && visibleNavItems.length === 0 ? (
                <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3">
                  <p className="text-sm font-bold text-(--text-secondary)">
                    No hay accesos disponibles para el rol{" "}
                    {getRoleLabel(user?.role)}.
                  </p>
                </div>
              ) : null}
            </nav>

            {hasActiveSession ? (
              <div className="mt-5 border-t border-(--border-muted) pt-4">
                <LogoutButton />
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </div>
  );
}