"use client";

import Link from "next/link";

import AsyncState from "@/components/ui/AsyncState";
import { useAuthSession } from "@/hooks/useAuthSession";
import { getRoleLabel, normalizeRole } from "@/lib/rolePermissions";

/**
 * Valida si el rol actual está incluido en la lista permitida.
 *
 * @param {string | undefined} role - Rol del usuario autenticado.
 * @param {string[]} allowedRoles - Roles autorizados.
 * @returns {boolean} True si el rol está autorizado.
 */
function isRoleAllowed(role, allowedRoles) {
  const normalizedRole = normalizeRole(role);

  return allowedRoles.includes(normalizedRole);
}

/**
 * Protege contenido visible según rol.
 *
 * Este guard no reemplaza permisos backend. Solo evita mostrar formularios o
 * páginas que no corresponden al rol autenticado.
 *
 * @param {{
 *   children: React.ReactNode,
 *   allowedRoles: string[],
 *   title?: string,
 *   description?: string
 * }} props - Configuración del guard.
 * @returns {JSX.Element | React.ReactNode} Contenido autorizado o estado bloqueado.
 */
export default function RoleAccessGuard({
  children,
  allowedRoles,
  title = "Acceso no disponible",
  description = "Tu rol actual no tiene permisos para acceder a esta sección.",
}) {
  const { user, isLoading } = useAuthSession();

  if (isLoading) {
    return (
      <AsyncState
        eyebrow="Permisos"
        title="Validando permisos"
        description="Estamos verificando tu rol antes de mostrar esta sección."
        variant="loading"
        isBusy
      />
    );
  }

  if (!user || !isRoleAllowed(user.role, allowedRoles)) {
    return (
      <AsyncState
        eyebrow="Permisos"
        title={title}
        description={`${description} Rol actual: ${
          user ? getRoleLabel(user.role) : "sin sesión"
        }.`}
        variant="error"
      >
        <Link href="/dashboard" className="btn-secondary w-fit">
          Volver al dashboard
        </Link>
      </AsyncState>
    );
  }

  return children;
}