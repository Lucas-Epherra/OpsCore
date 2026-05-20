"use client";

import { useRouter } from "next/navigation";

import { clearAuthSession } from "@/lib/authStorage";

/**
 * Botón de cierre de sesión local.
 *
 * Para el MVP limpiamos localStorage y volvemos al inicio.
 * Más adelante se puede conectar también a `/api/auth/logout/`
 * si backend confirma el body exacto esperado.
 */
export default function LogoutButton() {
  const router = useRouter();

  function handleLogout() {
    clearAuthSession();
    router.push("/");
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="btn-secondary w-full justify-center"
    >
      Cerrar sesión
    </button>
  );
}