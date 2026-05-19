import { redirect } from "next/navigation";

/**
 * Redirección temporal.
 *
 * La raíz `/` funciona como pantalla principal de login visual mientras
 * la autenticación real está pendiente de backend.
 */
export default function LoginPage() {
  redirect("/");
}