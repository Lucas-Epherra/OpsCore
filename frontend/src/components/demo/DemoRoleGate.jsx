"use client";

import Link from "next/link";

import { canDemoRole, getDemoRoleLabel } from "@/constants/demoRoles";
import { useDemoRole } from "@/hooks/useDemoRole";

/**
 * Componente de control visual por rol demo.
 *
 * No es seguridad real. Solo oculta o muestra UI en modo demo.
 * La autorización real debe venir desde backend.
 */
export default function DemoRoleGate({ permission, children, fallback }) {
  const demoRole = useDemoRole();

  if (!demoRole) return null;

  if (canDemoRole(demoRole, permission)) {
    return children;
  }

  if (fallback) {
    return fallback;
  }

  return (
    <section className="panel p-6 md:p-8">
      <p className="page-eyebrow">Acceso limitado</p>

      <h2 className="text-2xl font-bold tracking-tight text-(--text-primary)">
        Acción no disponible para {getDemoRoleLabel(demoRole)}
      </h2>

      <p className="mt-2 max-w-2xl text-sm leading-6 text-(--text-muted)">
        Esta restricción es solo visual para la demo. La autorización real debe
        implementarse desde backend cuando exista autenticación.
      </p>

      <Link href="/" className="btn-secondary mt-5 w-fit">
        Cambiar rol demo
      </Link>
    </section>
  );
}