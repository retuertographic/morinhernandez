"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { WaIcon } from "@/components/sites/morinhernandez/wa-icon"
import { messageFor } from "@/lib/novedades"
import { FIRM, whatsappLink } from "@/lib/site"

/** Novedad: barra fija en móvil con Llamar · WhatsApp (mensaje según la página) · Cita (abre el calendario). */
export function MobileBar() {
  const pathname = usePathname()
  return (
    <nav aria-label="Contacto rápido" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-white/15 bg-navy font-lato text-[13px] text-white shadow-[0_-4px_16px_rgba(0,0,0,0.2)] md:hidden">
      <a href={FIRM.phoneHref} className="flex min-h-14 flex-col items-center justify-center gap-0.5">
        <svg viewBox="0 0 512 512" className="size-5" aria-hidden="true">
          <path fill="currentColor" d="M497.4 361.8l-112-48a24 24 0 00-28 6.9l-49.6 60.6A370.7 370.7 0 01130.6 204.1l60.6-49.6a23.9 23.9 0 006.9-28l-48-112A24.2 24.2 0 00122.6.6l-104 24A24 24 0 000 48c0 256.5 207.9 464 464 464a24 24 0 0023.4-18.6l24-104a24.3 24.3 0 00-14-27.6z" />
        </svg>
        Llamar
      </a>
      <a
        href={whatsappLink(messageFor(pathname))}
        // En los artículos, el mensaje cita el título del artículo que se está leyendo.
        onClick={(e) => {
          const title = document.querySelector("article h1")?.textContent || undefined
          e.currentTarget.href = whatsappLink(messageFor(pathname, title))
        }}
        target="_blank"
        rel="noopener"
        className="flex min-h-14 flex-col items-center justify-center gap-0.5 bg-[#25d366] font-bold text-[#0b3d1f]">
        <WaIcon />
        WhatsApp
      </a>
      <Link prefetch={false} href="/contacto/#cita" data-cita className="flex min-h-14 flex-col items-center justify-center gap-0.5 bg-gold font-bold text-navy">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        Pedir cita
      </Link>
    </nav>
  )
}
