"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { loginUser } from "@/lib/authApi";
import { saveAuthSession } from "@/lib/authStorage";

const initialFormState = {
  email: "",
  password: "",
  rememberSession: false,
};

/**
 * Formulario de login conectado a Django mediante cookies HttpOnly.
 *
 * El backend setea las cookies de sesión. El frontend cachea únicamente datos
 * no sensibles del usuario para pintar UI y no guarda access/refresh tokens.
 *
 * @returns {JSX.Element} Formulario de autenticación.
 */
export default function LoginForm() {
  const router = useRouter();

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  /**
   * Actualiza campos controlados del formulario.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} event - Evento del input.
   * @returns {void}
   */
  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));

    setErrorMessage("");
  }

  /**
   * Alterna la visibilidad del campo contraseña.
   *
   * @returns {void}
   */
  function handleTogglePasswordVisibility() {
    setIsPasswordVisible((currentValue) => !currentValue);
  }

  /**
   * Valida campos mínimos antes de llamar a Django.
   *
   * @returns {{ email?: string, password?: string }} Errores del formulario.
   */
  function validateForm() {
    const newErrors = {};
    const cleanEmail = formData.email.trim();
    const cleanPassword = formData.password.trim();

    if (!cleanEmail) {
      newErrors.email = "El email es obligatorio.";
    }

    if (cleanEmail && !cleanEmail.includes("@")) {
      newErrors.email = "Ingresá un email válido.";
    }

    if (!cleanPassword) {
      newErrors.password = "La contraseña es obligatoria.";
    }

    return newErrors;
  }

  /**
   * Ejecuta login real contra Django.
   *
   * @param {React.FormEvent<HTMLFormElement>} event - Evento submit.
   * @returns {Promise<void>}
   */
  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setErrorMessage("");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const authSession = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      saveAuthSession(authSession);

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudo iniciar sesión. Intentá nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
      aria-describedby={errorMessage ? "login-error" : undefined}
    >
      <div className="form-group">
        <label htmlFor="email" className="form-label">
          Email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="operador@opscore.com"
          autoComplete="email"
          className="form-control"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />

        {errors.email ? (
          <p
            id="email-error"
            className="text-sm font-medium text-(--status-critical)"
          >
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="form-group">
        <label htmlFor="password" className="form-label">
          Contraseña
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={isPasswordVisible ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            placeholder="Ingresá tu contraseña"
            autoComplete="current-password"
            className="form-control pr-24"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
          />

          <button
            type="button"
            onClick={handleTogglePasswordVisibility}
            className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-md px-3 py-1.5 text-xs font-black text-(--text-secondary) transition hover:bg-(--surface-soft) hover:text-(--text-primary) focus:outline-none"
            aria-label={
              isPasswordVisible ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? "Ocultar" : "Mostrar"}
          </button>
        </div>

        {errors.password ? (
          <p
            id="password-error"
            className="text-sm font-medium text-(--status-critical)"
          >
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 rounded-md border border-(--border-muted) bg-(--surface-soft) p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-(--text-secondary)">
          <input
            name="rememberSession"
            type="checkbox"
            checked={formData.rememberSession}
            onChange={handleChange}
            className="h-4 w-4 rounded border-(--border-muted)"
          />

          Mantener sesión iniciada
        </label>

        <span className="text-sm font-medium text-(--text-muted)">
          Cookies HttpOnly
        </span>
      </div>

      {errorMessage ? (
        <div
          id="login-error"
          className="rounded-md border border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] px-4 py-3 text-sm font-bold leading-6 text-(--status-critical)"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Ingresando..." : "Ingresar"}
      </button>

      <p className="text-center text-sm leading-6 text-(--text-muted)">
        El acceso está limitado a usuarios registrados del equipo OpsCore.{" "}
        <Link
          href="/"
          className="font-bold text-(--brand-secondary) underline-offset-4 hover:underline"
        >
          Volver al inicio
        </Link>
      </p>
    </form>
  );
}