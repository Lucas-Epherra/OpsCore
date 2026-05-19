"use client";

import { useRouter } from "next/navigation";

import { demoRoleOptions } from "@/constants/demoRoles";
import { saveDemoRole } from "@/lib/demoRoleStorage";

/**
 * Selector visual de roles para recorrer la demo sin autenticación real.
 *
 * Guarda el rol en localStorage y redirige a una pantalla inicial según el rol.
 */
export default function DemoRoleSelector() {
  const router = useRouter();

  function handleSelectRole(role) {
    saveDemoRole(role.id);
    router.push(role.href);
  }

  return (
    <section className="mt-8">
      <div>
        <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">
          Acceso demo por rol
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
          Entrar como usuario demo
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Seleccioná un rol para recorrer la demo con una experiencia más
          cercana al producto real. Esto no reemplaza la autenticación backend.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {demoRoleOptions.map((role) => (
          <button
            key={role.id}
            type="button"
            onClick={() => handleSelectRole(role)}
            className="group rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 focus:outline-none focus:ring-4 focus:ring-orange-200"
          >
            <span className="text-lg font-black text-slate-950">
              {role.label}
            </span>

            <span className="mt-2 block text-sm font-semibold leading-6 text-slate-700">
              {role.description}
            </span>

            <span className="mt-3 block text-xs font-black uppercase tracking-[0.16em] text-slate-500 group-hover:text-orange-700">
              {role.helper}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}