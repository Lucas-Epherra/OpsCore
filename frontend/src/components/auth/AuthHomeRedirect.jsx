"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";

/**
 * Redirige usuarios autenticados fuera de la pantalla de login/home.
 *
 * Como la sesión actual vive en localStorage, esta validación debe correr
 * del lado cliente. Si existe sesión, enviamos al usuario al dashboard.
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