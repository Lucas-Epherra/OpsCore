"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
 * Navegación principal del MVP.
 *
 * Cada item declara su permiso de visibilidad para evitar mostrar accesos
 * que no corresponden al rol autenticado.
 */
const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    description: "Resumen operativo",
    tag: "Home",
    permission: NAV_PERMISSIONS.ALL_AUTHENTICATED,
  },
  {
    label: "Incidentes",
    href: "/incidents",
    description: "Listado y seguimiento",
    tag: "Flow",
    permission: NAV_PERMISSIONS.ALL_AUTHENTICATED,
  },
  {
    label: "Reportar incidente",
    href: "/incidents/new",
    description: "Formulario mobile-first",
    tag: "New",
    isAction: true,
    permission: NAV_PERMISSIONS.CREATE_INCIDENT,
  },
  {
    label: "Reportes",
    href: "/reports",
    description: "Causas y métricas",
    tag: "Data",
    permission: NAV_PERMISSIONS.VIEW_REPORTS,
  },
];

/**
 * Determina qué item debe marcarse como activo.
 *
 * Casos especiales:
 * - /incidents/new pertenece a "Reportar incidente".
 * - /incidents y /incidents/[id] pertenecen a "Incidentes".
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
 * Determina si el usuario puede ver el acceso a crear incidentes.
 *
 * Regla de navegación esperada:
 * - operador puede reportar.
 * - admin ve todo.
 *
 * @param {{ role?: string } | null} user - Usuario autenticado.
 * @returns {boolean} True si puede ver el link de creación.
 */
function canViewCreateIncidentRoute(user) {
  const role = normalizeRole(user?.role);

  return CREATE_INCIDENT_ROUTE_ROLES.includes(role);
}

/**
 * Determina si un item de navegación debe mostrarse para el usuario actual.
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
 * Sidebar principal de OpsCore.
 *
 * Se oculta en mobile para evitar overflow horizontal.
 * En desktop muestra branding, navegación filtrada por rol, estado del MVP
 * y, cuando existe sesión, información del usuario autenticado junto con logout.
 *
 * @returns {JSX.Element} Sidebar de navegación.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const authSession = useAuthSession();

  const user = authSession?.user || null;
  const hasActiveSession = Boolean(user);

  const visibleNavItems = navItems.filter((item) => {
    return canViewNavItem(item, user);
  });

  return (
    <aside
      className="hidden shrink-0 lg:block lg:w-[18rem]"
      aria-label="Panel lateral de OpsCore"
    >
      <div className="space-y-4 lg:sticky lg:top-4">
        <section className="rounded-md border border-(--border-muted) bg-(--surface) p-4 shadow-sm">
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-sm focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)]"
            aria-label="Ir al inicio de OpsCore"
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-(--brand-primary) shadow-sm transition group-hover:scale-[1.02]">
              <Image
                src="/opscore-logo.png"
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="44px"
                className="object-contain"
              />
            </span>

            <span className="min-w-0">
              <span className="block truncate text-base font-black leading-tight text-(--text-primary)">
                OpsCore
              </span>

              <span className="block truncate text-sm leading-tight text-(--text-muted)">
                Incident Management
              </span>
            </span>
          </Link>

          <div className="mt-4 rounded-md border border-(--border-muted) bg-(--surface-soft) px-3 py-2">
            <p className="flex items-center gap-2 text-sm font-bold text-(--text-secondary)">
              <span
                className="h-2 w-2 rounded-full bg-(--status-resolved)"
                aria-hidden="true"
              />
              MVP operativo
            </p>
          </div>
        </section>

        {hasActiveSession ? (
          <section
            className="rounded-md border border-(--border-muted) bg-(--surface) p-4 shadow-sm"
            aria-label="Sesión activa"
          >
            <AuthSessionBadge />

            <div className="mt-4">
              <LogoutButton />
            </div>
          </section>
        ) : null}

        <nav
          className="rounded-md border border-(--border-muted) bg-(--surface) p-4 shadow-sm"
          aria-label="Navegación principal"
        >
          <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-(--text-muted)">
            Navegación
          </p>

          {authSession.isLoading ? (
            <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3">
              <p className="text-sm font-bold text-(--text-secondary)">
                Validando sesión...
              </p>
            </div>
          ) : null}

          {!authSession.isLoading && !hasActiveSession ? (
            <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3">
              <p className="text-sm font-bold text-(--text-secondary)">
                Iniciá sesión para ver la navegación del sistema.
              </p>
            </div>
          ) : null}

          {hasActiveSession ? (
            <ul className="grid gap-2">
              {visibleNavItems.map((item) => {
                const isActive = isNavItemActive(pathname, item.href);

                const activeBorderColor = item.isAction
                  ? "border-[var(--safety-orange)]"
                  : "border-[var(--brand-accent)]";

                const activeBarColor = item.isAction
                  ? "bg-[var(--safety-orange)]"
                  : "bg-[var(--brand-accent)]";

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative block rounded-md border px-4 py-3 transition hover:border-(--brand-accent) hover:bg-(--surface-soft) focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)] ${
                        isActive
                          ? `${activeBorderColor} bg-(--surface-muted)`
                          : "border-transparent"
                      }`}
                    >
                      {isActive ? (
                        <span
                          className={`absolute left-0 top-0 h-full w-1 rounded-l-md ${activeBarColor}`}
                          aria-hidden="true"
                        />
                      ) : null}

                      <span className="flex items-start justify-between gap-3">
                        <span>
                          <span className="block text-sm font-black text-(--text-primary)">
                            {item.label}
                          </span>

                          <span className="mt-1 block text-xs leading-5 text-(--text-muted)">
                            {item.description}
                          </span>
                        </span>

                        <span className="rounded border border-(--border-soft) bg-(--surface-soft) px-2 py-1 text-[0.68rem] font-black uppercase tracking-[0.08em] text-(--brand-secondary)">
                          {item.tag}
                        </span>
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

        <section className="rounded-md border border-(--border-muted) bg-(--surface) p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-base font-black text-(--text-primary)">
                MVP Release
              </p>

              <p className="mt-3 text-sm leading-6 text-(--text-muted)">
                Creación, asignación, resolución y trazabilidad conectadas al
                backend real.
              </p>
            </div>

            <span className="rounded border border-(--border-soft) bg-(--surface-soft) px-3 py-1 text-xs font-black uppercase tracking-[0.08em] text-(--brand-secondary)">
              MVP
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3 text-center">
              <dt className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-(--text-muted)">
                Roles
              </dt>
              <dd className="mt-1 text-lg font-black text-(--text-primary)">
                4
              </dd>
            </div>

            <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3 text-center">
              <dt className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-(--text-muted)">
                API
              </dt>
              <dd className="mt-1 text-lg font-black text-(--text-primary)">
                Real
              </dd>
            </div>

            <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-3 text-center">
              <dt className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-(--text-muted)">
                QA
              </dt>
              <dd className="mt-1 text-lg font-black text-(--text-primary)">
                Listo
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </aside>
  );
}