"use client";

import Link from "next/link";
import { useState } from "react";

const initialFormState = {
  email: "",
  password: "",
  rememberSession: false,
};

/**
 * Formulario visual de login para OpsCore.
 *
 * Esta implementación valida campos en cliente y deja preparada la estructura
 * para conectar el futuro endpoint de autenticación.
 *
 * No crea sesión real, no guarda tokens y no protege rutas porque todavía falta
 * definición backend sobre JWT, cookies, roles y endpoint `/auth/login`.
 */
export default function LoginForm() {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [infoMessage, setInfoMessage] = useState("");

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

    setInfoMessage("");
  }

  /**
   * Valida formato mínimo del formulario antes de simular el envío.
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

    if (cleanPassword && cleanPassword.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres.";
    }

    return newErrors;
  }

  /**
   * Simula el envío del formulario sin autenticar realmente.
   *
   * La integración real debe esperar el contrato de backend:
   * POST /auth/login
   * GET /auth/me
   * POST /auth/logout
   */
  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setInfoMessage("");
      return;
    }

    setInfoMessage(
      "Pantalla lista. La autenticación real queda pendiente del endpoint de backend.",
    );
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
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="password" className="form-label">
            Contraseña
          </label>

          <span className="text-xs font-bold uppercase tracking-[0.14em] text-(--text-muted)">
            Demo UI
          </span>
        </div>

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
          Pendiente de backend
        </span>
      </div>

      {infoMessage ? (
        <div
          className="rounded-md border border-[rgba(65,90,119,0.24)] bg-[rgba(65,90,119,0.08)] px-4 py-3 text-sm font-bold leading-6 text-[#263d5c]"
          role="status"
        >
          {infoMessage}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" className="btn-primary w-full justify-center">
          Ingresar
        </button>

        <Link href="/dashboard" className="btn-secondary w-full justify-center">
          Ver demo
        </Link>
      </div>
    </form>
  );
}