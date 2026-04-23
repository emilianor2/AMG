import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AMG Prop Finder",
  description: "Buscador y tablero para monitorear oportunidades inmobiliarias en Mendoza.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <header className="app-shell py-6">
          <div className="glass-panel header-shell rounded-[28px] px-6 py-4">
            <Link href="/" className="flex items-center gap-3 min-w-0">
              <div className="logo-mark">
                <Image
                  src="/amg-logo.jpeg"
                  alt="AMG"
                  width={56}
                  height={56}
                  className="logo-mark-image"
                />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--brand)]">
                  AMG
                </p>
                <p className="text-lg font-semibold">Prop Finder</p>
              </div>
            </Link>

            <nav className="header-nav flex items-center gap-3 text-sm font-medium">
              <Link href="/" className="pill">
                Inicio
              </Link>
              <Link href="/resultados" className="pill">
                Resultados
              </Link>
              <Link href="/admin" className="pill">
                Admin
              </Link>
            </nav>
          </div>
        </header>

        <main className="pb-14">{children}</main>
      </body>
    </html>
  );
}
