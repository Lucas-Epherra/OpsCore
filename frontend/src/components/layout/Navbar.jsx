import Image from "next/image";
import Link from "next/link";

import MobileNavigation from "@/components/layout/MobileNavigation";
import NavbarActions from "@/components/layout/NavbarActions";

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

        <NavbarActions />

        <MobileNavigation />
      </div>
    </header>
  );
}