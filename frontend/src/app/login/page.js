import Link from "next/link";

import LoginForm from "@/components/auth/LoginForm";

/**
 * Página visual de login para OpsCore.
 *
 * Mantiene la página como Server Component y delega la interacción del
 * formulario a `LoginForm`, que es el único Client Component necesario.
 */
export default function LoginPage() {
  return (
    <main className="min-h-full bg-slate-50 px-5 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <article className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 sm:p-8 lg:p-10">
            <Link
              href="/"
              className="inline-flex text-sm font-black text-slate-600 transition hover:text-slate-950"
            >
              ← Volver al inicio
            </Link>

            <div className="mt-8">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">
                Acceso operativo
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
          </div>
        </article>

        <aside className="rounded-4xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm sm:p-8 lg:p-10">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-400">
            OpsCore · MVP
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
            Login visual listo para integración.
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-300">
            Esta pantalla no inventa autenticación. Define la experiencia de
            usuario y deja preparada la estructura para conectar el backend
            cuando exista contrato de auth.
          </p>

          <div className="mt-8 grid gap-4">
            <FeatureItem
              title="UI lista"
              description="Formulario accesible con email, contraseña, validaciones y estados."
            />

            <FeatureItem
              title="Sin sesión falsa"
              description="No guarda tokens, no crea roles ficticios y no protege rutas todavía."
            />

            <FeatureItem
              title="Pendiente backend"
              description="Requiere POST /auth/login, GET /auth/me y POST /auth/logout."
            />
          </div>
        </aside>
      </section>
    </main>
  );
}

/**
 * Item informativo reutilizable para explicar el alcance técnico del login.
 */
function FeatureItem({ title, description }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h3 className="font-black text-white">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}