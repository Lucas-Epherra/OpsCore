"use client";

import { useAuthSession } from "@/hooks/useAuthSession";

/**
 * Mapea el rol backend a un label legible.
 */
function formatRole(role) {
  switch (role) {
    case "operador":
      return "Operador";
    case "supervisor":
      return "Supervisor";
    case "manager":
      return "Manager";
    case "admin":
      return "Admin";
    default:
      return role || "Sin rol";
  }
}

/**
 * Badge visual de sesión autenticada.
 */
export default function AuthSessionBadge() {
  const session = useAuthSession();

  if (!session?.user) return null;

  return (
    <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-4">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-(--text-muted)">
        Sesión activa
      </p>

      <div className="mt-2 flex flex-col gap-2">
        <p className="text-sm font-black text-(--text-primary)">
          {session.user.name}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full border border-(--border-muted) bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-(--text-secondary)">
            {formatRole(session.user.role)}
          </span>

          {session.user.areaName ? (
            <span className="inline-flex rounded-full border border-(--border-muted) bg-white px-3 py-1 text-xs font-bold text-(--text-secondary)">
              {session.user.areaName}
            </span>
          ) : null}
        </div>

        <p className="text-sm text-(--text-muted)">{session.user.email}</p>
      </div>
    </div>
  );
}