"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { logoutUser } from "@/lib/authApi";
import { clearAuthSession } from "@/lib/authStorage";

/**
 * Botón de cierre de sesión.
 *
 * Llama al backend para limpiar cookies HttpOnly y limpia la sesión visual local.
 *
 * @returns {JSX.Element} Botón de logout.
 */
export default function LogoutButton() {
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /**
   * Cierra sesión en backend y limpia estado local de UI.
   *
   * @returns {Promise<void>}
   */
  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await logoutUser();
    } finally {
      clearAuthSession();
      router.push("/");
      router.refresh();
      setIsLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="btn-secondary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoggingOut ? "Cerrando..." : "Cerrar sesión"}
    </button>
  );
}