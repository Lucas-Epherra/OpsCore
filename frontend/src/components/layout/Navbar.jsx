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
          className="flex min-w-0 shrink items-center rounded-sm focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)]"
          aria-label="Ir al inicio de OpsCore"
        >
          <span className="relative block h-11 w-[min(54vw,190px)] shrink-0 sm:w-52.5 lg:h-11 lg:w-65">
            <Image
              src="/opscore-brand.png"
              alt="OpsCore Incident Management"
              fill
              priority
              sizes="(max-width: 639px) 190px, (max-width: 1023px) 210px, 260px"
              className="object-contain object-left"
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