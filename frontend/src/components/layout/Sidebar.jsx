"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import AuthSessionBadge from "@/components/auth/AuthSessionBadge";
import LogoutButton from "@/components/auth/LogoutButton";
import { useAuthSession } from "@/hooks/useAuthSession";

/**
 * Navegación principal del MVP.
 *
 * Centralizamos los items para que la navegación sea fácil de mantener.
 * Si más adelante agregamos roles o nuevas vistas, se modifica este array
 * sin tocar la estructura principal del componente.
 */
const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    description: "Resumen operativo",
    tag: "Home",
  },
  {
    label: "Incidentes",
    href: "/incidents",
    description: "Listado y seguimiento",
    tag: "Flow",
  },
  {
    label: "Reportar incidente",
    href: "/incidents/new",
    description: "Formulario mobile-first",
    tag: "New",
    isAction: true,
  },
  {
    label: "Reportes",
    href: "/reports",
    description: "Causas y métricas",
    tag: "Data",
  },
];

/**
 * Determina qué item debe marcarse como activo.
 *
 * Casos especiales:
 * - /incidents/new pertenece a "Reportar incidente".
 * - /incidents y /incidents/[id] pertenecen a "Incidentes".
 *
 * Normalizamos la ruta para evitar errores con barras finales.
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
 * Sidebar principal de OpsCore.
 *
 * Muestra navegación, estado del MVP y, cuando existe sesión real,
 * información del usuario autenticado junto con la acción de logout.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const authSession = useAuthSession();
  const hasActiveSession = Boolean(authSession?.user);

  return (
    <aside className="hidden w-72 shrink-0 border-r border-(--border-muted) bg-(--surface) py-5 md:block">
      <div className="sticky top-5">
        {/* Brand / Producto */}
        <div className="rounded-md border border-(--border-muted) bg-(--surface-elevated) p-4 shadow-(--shadow-card)">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-sm border border-(--brand-primary) bg-(--brand-primary) text-sm font-black text-white">
              OC
            </div>

            <div>
              <p className="text-sm font-black tracking-tight text-(--text-primary)">
                OpsCore
              </p>

              <p className="mt-0.5 text-xs font-medium text-(--text-muted)">
                Incident Management
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-sm border border-(--border-muted) bg-(--surface-soft) px-3 py-2">
            <span className="size-2 rounded-sm bg-(--status-resolved)" />

            <span className="text-xs font-bold text-(--text-secondary)">
              MVP operativo
            </span>
          </div>

          {hasActiveSession ? (
            <div className="mt-4 space-y-3">
              <AuthSessionBadge />
              <LogoutButton />
            </div>
          ) : null}
        </div>

        {/* Navegación */}
        <div className="mt-6">
          <p className="px-2 text-[0.68rem] font-black uppercase tracking-[0.2em] text-(--text-muted)">
            Navegación
          </p>

          <nav className="mt-3 space-y-1.5" aria-label="Navegación principal">
            {navItems.map((item) => {
              const isActive = isNavItemActive(pathname, item.href);

              const activeBorderColor = item.isAction
                ? "border-[var(--safety-orange)]"
                : "border-[var(--brand-accent)]";

              const activeBarColor = item.isAction
                ? "bg-[var(--safety-orange)]"
                : "bg-[var(--brand-accent)]";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative block overflow-hidden rounded-sm border px-3.5 py-3 transition duration-150 ${
                    isActive
                      ? `${activeBorderColor} bg-(--surface-muted) text-(--text-primary)`
                      : "border-transparent text-(--text-secondary) hover:border-(--border-muted) hover:bg-(--surface-soft) hover:text-(--text-primary)"
                  }`}
                >
                  {isActive && (
                    <span
                      className={`absolute inset-y-2 left-0 w-1 rounded-r-sm ${activeBarColor}`}
                    />
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="block text-sm font-black tracking-tight">
                        {item.label}
                      </span>

                      <span
                        className={`mt-1 block text-xs leading-5 ${
                          isActive
                            ? "text-(--text-secondary)"
                            : "text-(--text-muted) group-hover:text-(--text-secondary)"
                        }`}
                      >
                        {item.description}
                      </span>
                    </div>

                    <span
                      className={`rounded-xs border px-2 py-1 text-[0.62rem] font-black uppercase tracking-wide ${
                        isActive
                          ? item.isAction
                            ? "border-[rgba(232,93,4,0.28)] bg-[rgba(232,93,4,0.1)] text-[#a04003]"
                            : "border-[rgba(65,90,119,0.28)] bg-[rgba(65,90,119,0.1)] text-[#263d5c]"
                          : "border-(--border-muted) bg-(--surface-soft) text-(--text-muted)"
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bloque contextual del sprint */}
        <div className="mt-7 rounded-md border border-(--border-muted) bg-(--surface-elevated) p-4 shadow-(--shadow-card)">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-black text-(--text-primary)">
              Sprint 1
            </p>

            <span className="rounded-xs border border-[rgba(65,90,119,0.28)] bg-[rgba(65,90,119,0.1)] px-2.5 py-1 text-[0.65rem] font-black uppercase tracking-wide text-[#263d5c]">
              Frontend
            </span>
          </div>

          <p className="mt-3 text-sm leading-6 text-(--text-muted)">
            Base visual, rutas principales, componentes compartidos y conexión
            inicial con autenticación real del backend.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-sm border border-(--border-muted) bg-(--surface-soft) p-2 text-center">
              <p className="text-sm font-black text-(--text-primary)">4</p>

              <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-wide text-(--text-muted)">
                Vistas
              </p>
            </div>

            <div className="rounded-sm border border-(--border-muted) bg-(--surface-soft) p-2 text-center">
              <p className="text-sm font-black text-(--text-primary)">
                API
              </p>

              <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-wide text-(--text-muted)">
                Auth
              </p>
            </div>

            <div className="rounded-sm border border-(--border-muted) bg-(--surface-soft) p-2 text-center">
              <p className="text-sm font-black text-(--text-primary)">
                QA
              </p>

              <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-wide text-(--text-muted)">
                Ready
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}