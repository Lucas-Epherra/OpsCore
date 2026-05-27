import Image from "next/image";
import Link from "next/link";

/**
 * Links principales visibles en mobile intermedio.
 *
 * En desktop la navegación principal vive en el Sidebar.
 * En mobile muy chico se prioriza evitar overflow horizontal.
 */
const mobileLinks = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Incidentes",
    href: "/incidents",
  },
  {
    label: "Reportar",
    href: "/incidents/new",
  },
];

/**
 * Barra superior principal de OpsCore.
 *
 * Usa el logo horizontal de marca sin forzar ancho excesivo en mobile.
 * Evita navegación visible en pantallas muy chicas para prevenir overflow.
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
          <span className="relative block h-10 w-[148px] shrink-0 sm:w-[178px] md:w-[230px]">
            <Image
              src="/opscore-brand.png"
              alt="OpsCore Incident Management"
              fill
              priority
              sizes="(max-width: 639px) 148px, (max-width: 767px) 178px, 230px"
              className="object-contain object-left"
            />
          </span>
        </Link>

        <nav
          className="hidden min-w-0 items-center gap-1.5 sm:flex md:hidden"
          aria-label="Navegación principal mobile"
        >
          {mobileLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm px-2 py-2 text-xs font-bold text-(--text-secondary) transition hover:bg-(--surface-soft) hover:text-(--text-primary) focus:outline-none focus:ring-4 focus:ring-[rgba(255,122,0,0.22)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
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
      </div>
    </header>
  );
}