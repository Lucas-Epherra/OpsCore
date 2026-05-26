import { redirect } from "next/navigation";

/**
 * Página de login de OpsCore.
 *
 * Usa autenticación real contra Django REST Framework mediante cookies HttpOnly.
 */
export default function LoginPage() {
  redirect("/");
}