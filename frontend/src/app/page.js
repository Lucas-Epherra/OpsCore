import Link from "next/link";

import LoginForm from "@/components/auth/LoginForm";

/**
 * Home principal de OpsCore.
 *
 * Mientras la autenticación real no esté integrada, usamos la raíz de la app
 * como pantalla de acceso visual. La demo sigue disponible sin auth para
 * validación del MVP, revisión del equipo y presentación del flujo operativo.
 */
export default function HomePage() {
  return (
    <main className="min-h-full bg-slate-50 px-5 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <article className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 sm:p-8 lg:p-10">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">
                OpsCore · Incident Management
              </p>

              <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Iniciar sesión
              </h1>

              <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
                Acceso preparado para operadores, supervisores y responsables de
                planta. La autenticación real se conectará cuando backend defina
                los endpoints de sesión.
              </p>
            </div>

            <div className="mt-8">
              <LoginForm />
            </div>

            <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold leading-6 text-amber-900">
                Modo demo activo: el acceso operativo está disponible sin
                autenticación hasta que backend entregue el flujo real de login.
              </p>
            </div>
          </div>
        </article>

        <aside className="rounded-4xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm sm:p-8 lg:p-10">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-400">
            MVP operativo
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
            Demo funcional sin autenticación real.
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-300">
            La interfaz permite validar el flujo principal de OpsCore:
            reportar incidentes, visualizar estados, asignar responsables,
            cerrar casos y revisar métricas iniciales.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-orange-500 px-6 py-3 text-base font-black text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200"
            >
              Entrar a la demo
            </Link>

            <Link
              href="/incidents/new"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-6 py-3 text-base font-black text-white transition hover:-translate-y-0.5 hover:bg-white/15 focus:outline-none focus:ring-4 focus:ring-white/20"
            >
              Reportar incidente
            </Link>
          </div>

          <div className="mt-8 grid gap-4">
            <FeatureItem
              title="Login visual"
              description="La pantalla de acceso ya existe, pero todavía no crea sesión real."
            />

            <FeatureItem
              title="Demo accesible"
              description="El equipo puede revisar el MVP sin depender de backend."
            />

            <FeatureItem
              title="Backend pendiente"
              description="La auth real depende de POST /auth/login, GET /auth/me y POST /auth/logout."
            />
          </div>
        </aside>
      </section>
    </main>
  );
}

/**
 * Item informativo reutilizable para explicar el alcance actual del MVP.
 */
function FeatureItem({ title, description }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h3 className="font-black text-white">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}