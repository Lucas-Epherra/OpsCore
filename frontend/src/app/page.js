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
    <main className="min-h-[calc(100vh-64px)] w-full min-w-0 overflow-x-hidden bg-slate-50 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <AuthHomeRedirect />

      <section className="mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-start gap-6 lg:min-h-[calc(100vh-8rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-8">
        <article className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:rounded-4xl">
          <div className="p-5 sm:p-8 lg:p-10">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500 sm:text-sm sm:tracking-[0.18em]">
                OpsCore · Incident Management
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Iniciar sesión
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Acceso para operadores, supervisores y responsables de planta.
                Iniciá sesión con tus credenciales para entrar al sistema.
              </p>
            </div>

            <div className="mt-7 sm:mt-8">
              <LoginForm />
            </div>
          </div>
        </article>

        <aside className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-4xl sm:p-8 lg:p-10">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500 sm:text-sm sm:tracking-[0.18em]">
            MVP operativo
          </p>

          <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Gestión de incidentes al alcance de tu mano.
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            OpsCore permite reportar incidentes, visualizar estados, asignar
            responsables y analizar información operativa desde una interfaz
            centralizada.
          </p>

          <div className="mt-7 grid gap-4 sm:mt-8">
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
 *
 * @param {{ title: string, description: string }} props - Contenido del item.
 * @returns {JSX.Element} Card informativa.
 */
function FeatureItem({ title, description }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:rounded-3xl sm:p-5">
      <h3 className="text-base font-black text-slate-950">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}