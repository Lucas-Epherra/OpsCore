import { redirect } from "next/navigation";

/**
 * Redirección temporal.
 *
 * La raíz `/` funciona como pantalla principal de login visual y selector de
 * rol demo mientras la autenticación real está pendiente de backend.
 */
export default function LoginPage() {
  redirect("/");
}