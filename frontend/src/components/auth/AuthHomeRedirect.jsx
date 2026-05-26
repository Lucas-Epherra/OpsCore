"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";

/**
 * Redirige desde la home cuando existe una sesión autenticada.
 *
 * La sesión real se valida contra `/api/auth/me/`. localStorage solo se usa
 * como cache visual de datos no sensibles del usuario.
 */
export default function AuthHomeRedirect() {
  const router = useRouter();
  const session = useAuthSession();

  useEffect(() => {
    if (!session?.user) return;

    router.replace("/dashboard");
  }, [router, session]);

  return null;
}