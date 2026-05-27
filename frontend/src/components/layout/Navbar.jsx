import Image from "next/image";
import Link from "next/link";

import MobileNavigation from "@/components/layout/MobileNavigation";

/**
 * Barra superior principal de OpsCore.
 *
 * Usa el logo horizontal de marca y muestra acciones desktop.
 * En tablet/mobile delega la navegación al menú hamburguesa.
 *
 * @returns {JSX.Element} Navbar principal de la aplicación.
 */
export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-(--border-muted) bg-(--surface)">
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <Link
          href="/"
          className="flex min-w-0 shrink items-center rounded-sm focus:outline-none"
          aria-label="Ir al inicio de OpsCore"
        >
          <span className="relative block h-11 w-[min(58vw,200px)] shrink-0 overflow-visible sm:w-55 lg:h-13 lg:w-82.5 xl:h-13 xl:w-92.5">
            <Image
              src="/opscore-brand.png"
              alt="OpsCore Incident Management"
              fill
              priority
              sizes="(max-width: 639px) 200px, (max-width: 1023px) 220px, (max-width: 1279px) 330px, 370px"
              className="origin-left object-contain object-left lg:scale-[1.12] xl:scale-[1.16]"
            />
          </span>
        </Link>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="rounded-xs border border-[rgba(65,90,119,0.28)] bg-[rgba(65,90,119,0.1)] px-3 py-1 text-xs font-bold text-[#263d5c]">
            Demo MVP
          </span>

          <Link
            href="/incidents/new"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200"
          >
            Nuevo incidente
          </Link>
        </div>

        <MobileNavigation />
      </div>
    </header>
  );
}
