import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import AuthRouteGuard from "@/components/auth/AuthRouteGuard";
import "./globals.css";

// Fuente principal de la aplicación.
// Next optimiza estas fuentes automáticamente.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Fuente monoespaciada.
// Puede servir más adelante para IDs técnicos, logs o códigos de incidentes.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Metadata global del proyecto.
export const metadata = {
  title: "OpsCore | Incident Management System",
  description:
    "Platform for reporting, tracking and analyzing operational incidents in industrial environments.",
  icons: {
    icon: "/opscore-logo.ico",
    shortcut: "/opscore-logo.ico",
    apple: "/opscore-logo.png",
  },
};

// Viewport explícito para evitar comportamientos raros en navegadores mobile.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full overflow-x-hidden bg-slate-950 text-slate-100">
        <Navbar />

        <div className="flex min-h-[calc(100vh-64px)] w-full overflow-x-hidden bg-slate-50">
          <div className="hidden shrink-0 lg:block lg:w-[18rem]">
            <Sidebar />
          </div>

          <div className="min-w-0 flex-1">
            <AuthRouteGuard>{children}</AuthRouteGuard>
          </div>
        </div>
      </body>
    </html>
  );
}