"use client";

import Link from "next/link";

import { useAuthSession } from "@/hooks/useAuthSession";
import { canCreateIncident } from "@/lib/rolePermissions";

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
  const userCanCreateIncident = canCreateIncident(user);

  return (
    <div className="hidden items-center gap-3 lg:flex">
      <span className="rounded-xs border border-[rgba(65,90,119,0.28)] bg-[rgba(65,90,119,0.1)] px-3 py-1 text-xs font-bold text-[#263d5c]">
        Demo MVP
      </span>

      {!authSession.isLoading && userCanCreateIncident ? (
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