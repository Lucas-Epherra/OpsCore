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
 * Formulario de login conectado a la API real de Django.
 *
 * Hace POST contra `/api/auth/login/`, guarda access/refresh token y usuario
 * en localStorage, y redirige al dashboard si la autenticación fue exitosa.
 */
export default function LoginForm() {
  const router = useRouter();

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Actualiza campos controlados del formulario.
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
   * Valida el formulario antes de llamar a la API.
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
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudo iniciar sesión. Intentá nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Ingresá tu contraseña"
          autoComplete="current-password"
          className="form-control"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />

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
          Auth real conectada
        </span>
      </div>

      {errorMessage ? (
        <div
          className="rounded-md border border-[rgba(176,42,55,0.28)] bg-[rgba(176,42,55,0.08)] px-4 py-3 text-sm font-bold leading-6 text-(--status-critical)"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Ingresando..." : "Ingresar"}
        </button>

        <Link href="/dashboard" className="btn-secondary w-full justify-center">
          Ver demo
        </Link>
      </div>
    </form>
  );
}