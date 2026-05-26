import AuthHomeRedirect from "@/components/auth/AuthHomeRedirect";
import LoginForm from "@/components/auth/LoginForm";

/**
 * Home principal de OpsCore.
 *
 * La raíz funciona como pantalla de acceso. Si existe una sesión activa,
 * `AuthHomeRedirect` redirige al usuario hacia `/dashboard`.
 */
export default function HomePage() {
  return (
    <main className="min-h-full bg-slate-50 px-5 py-6 sm:px-6 lg:px-8">
      <AuthHomeRedirect />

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
                Acceso para operadores, supervisores y responsables de planta.
                Iniciá sesión con tus credenciales para entrar al sistema.
              </p>
            </div>

            <div className="mt-8">
              <LoginForm />
            </div>
          </div>
        </article>

        <aside className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">
            MVP operativo
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Gestión de incidentes al alcance de tu mano.
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            OpsCore permite reportar incidentes, visualizar estados, asignar
            responsables y analizar información operativa desde una interfaz
            centralizada.
          </p>

          <div className="mt-8 grid gap-4">
            <FeatureItem
              title="Autenticación real"
              description="El login está conectado con la API de Django y guarda la sesión autenticada."
            />

            <FeatureItem
              title="Roles desde backend"
              description="El rol visible del usuario proviene de la respuesta real de autenticación."
            />

            <FeatureItem
              title="Trazabilidad operativa"
              description="Los incidentes conservan estado, responsable, solución aplicada e historial de seguimiento."
            />
          </div>
        </aside>
      </section>
    </main>
  );
}

/**
 * Item informativo reutilizable para explicar el estado actual del MVP.
 */
function FeatureItem({ title, description }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-black text-slate-950">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}