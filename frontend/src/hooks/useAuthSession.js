"use client";

import { useEffect, useState } from "react";

import { getAuthSession } from "@/lib/authStorage";

/**
 * Hook cliente para leer y sincronizar la sesión autenticada.
 */
export function useAuthSession() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    function syncSession() {
      setSession(getAuthSession());
    }

    syncSession();

    window.addEventListener("opscore-auth-updated", syncSession);
    window.addEventListener("storage", syncSession);
    window.addEventListener("focus", syncSession);

    return () => {
      window.removeEventListener("opscore-auth-updated", syncSession);
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("focus", syncSession);
    };
  }, []);

  return session;
}