"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";
import { getDefaultRouteByRole } from "@/lib/rolePermissions";

/**
 * Redirige desde la home cuando existe una sesión autenticada.
 *
 * La sesión real se valida contra `/api/auth/me/`. localStorage solo se usa
 * como cache visual de datos no sensibles del usuario.
 *
 * @returns {null}
 */
export default function AuthHomeRedirect() {
  const router = useRouter();
  const session = useAuthSession();

  useEffect(() => {
    if (session.isLoading || !session?.user) return;

    router.replace(getDefaultRouteByRole(session.user));
  }, [router, session.isLoading, session.user]);

  return null;
}