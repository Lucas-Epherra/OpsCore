"use client";

import Link from "next/link";

import { getDemoRoleLabel } from "@/constants/demoRoles";
import { useDemoRole } from "@/hooks/useDemoRole";

/**
 * Badge visual para mostrar el rol demo activo.
 */
export default function DemoRoleBadge() {
  const demoRole = useDemoRole();

  if (!demoRole) return null;

  return (
    <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-bold leading-6 text-amber-950">
        Modo demo activo:{" "}
        <span className="font-black">{getDemoRoleLabel(demoRole)}</span>
      </p>

      <Link
        href="/"
        className="mt-2 inline-flex text-sm font-black text-amber-900 underline-offset-4 hover:underline"
      >
        Cambiar rol
      </Link>
    </div>
  );
}