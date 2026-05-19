import LoginForm from "@/components/auth/LoginForm";
import DemoRoleSelector from "@/components/demo/DemoRoleSelector";

/**
 * Home principal de OpsCore.
 *
 * Mientras la autenticación real no esté integrada, usamos la raíz de la app
 * como pantalla de acceso visual y selector de rol demo.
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

        <aside className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">
            MVP operativo
          </p>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Recorré la demo según el rol.
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            Cada rol muestra una experiencia distinta para validar el flujo del
            producto. Las restricciones son visuales y temporales.
          </p>

          <DemoRoleSelector />
        </aside>
      </section>
    </main>
  );
}