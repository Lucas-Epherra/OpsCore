"use client";

import Link from "next/link";

import { useAuthSession } from "@/hooks/useAuthSession";
import { normalizeRole } from "@/lib/rolePermissions";

/**
 * Determina si el usuario debe ver el CTA desktop de creación desde el navbar.
 *
 * Regla UX MVP:
 * - El operador ya inicia y trabaja sobre `/incidents/new`, por lo tanto no
 *   necesita un CTA global duplicado en el navbar.
 * - Admin conserva acceso amplio para pruebas o administración futura.
 *
 * @param {{ role?: string } | null | undefined} user - Usuario autenticado.
 * @returns {boolean} True si debe mostrarse el CTA del navbar.
 */
function canViewNavbarCreateIncidentAction(user) {
  const role = normalizeRole(user?.role);

  return role === "admin";
}

/**
 * Acciones desktop del navbar.
 *
 * Mantiene el Navbar principal como Server Component y encapsula la lógica
 * interactiva de sesión/rol en un componente cliente hoja.
 *
 * @returns {JSX.Element} Acciones visibles del navbar desktop.
 */
export default function NavbarActions() {
  const authSession = useAuthSession();
  const user = authSession?.user || null;
  const shouldShowCreateIncidentAction =
    !authSession.isLoading && canViewNavbarCreateIncidentAction(user);

  return (
    <div className="hidden items-center gap-3 lg:flex">
      <span className="rounded-xs border border-[rgba(65,90,119,0.28)] bg-[rgba(65,90,119,0.1)] px-3 py-1 text-xs font-bold text-[#263d5c]">
        Demo MVP
      </span>

      {shouldShowCreateIncidentAction ? (
        <Link
          href="/incidents/new"
          className="inline-flex min-h-10 items-center justify-center rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200"
        >
          Nuevo incidente
        </Link>
      ) : null}
    </div>
  );
}