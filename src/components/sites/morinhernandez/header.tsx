"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { FIRM, NAV, withBase } from "@/lib/site"

const LOGO = "/wp-content/uploads/2025/09/Diseno-sin-titulo.webp"

export function Social({ className = "size-4", linkClass = "text-white hover:text-gold" }: { className?: string; linkClass?: string }) {
  const items = [
    {
      href: FIRM.instagram,
      label: "Instagram de Morín Hernández Abogados",
      d: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 3.1a6.7 6.7 0 100 13.4 6.7 6.7 0 000-13.4zm0 11a4.3 4.3 0 110-8.6 4.3 4.3 0 010 8.6zm6.9-11.3a1.6 1.6 0 11-3.2 0 1.6 1.6 0 013.2 0z",
    },
    {
      href: FIRM.facebook,
      label: "Facebook de Morín Hernández Abogados",
      d: "M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.6c-4 0-4.9 3-4.9 4.9v2H6.8v4h2.4V22.4h4.8V12.5h3.3l.4-4H14z",
    },
    {
      href: FIRM.linkedin,
      label: "LinkedIn de Morín Hernández Abogados",
      d: "M20.4 2H3.6C2.7 2 2 2.7 2 3.6v16.8c0 .9.7 1.6 1.6 1.6h16.8c.9 0 1.6-.7 1.6-1.6V3.6c0-.9-.7-1.6-1.6-1.6zM8 19H5V9.5h3V19zM6.5 8.2a1.7 1.7 0 110-3.5 1.7 1.7 0 010 3.5zM19 19h-3v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V19h-3V9.5h2.8v1.3c.4-.7 1.4-1.5 2.8-1.5 3 0 3.6 2 3.6 4.6V19z",
    },
    {
      href: `https://wa.me/${FIRM.whatsapp}`,
      label: "Contactar por WhatsApp",
      d: "M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3c-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.3-.3-.3-.5-.4z",
    },
  ]
  return (
    <ul className="flex items-center gap-1">
      {items.map((s) => (
        <li key={s.label}>
          <a href={s.href} target="_blank" rel="noopener" aria-label={s.label} className={`grid size-10 place-items-center ${linkClass}`}>
            <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
              <path fill="currentColor" d={s.d} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}

function Phone() {
  return (
    <svg viewBox="0 0 512 512" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M497.4 361.8l-112-48a24 24 0 00-28 6.9l-49.6 60.6A370.7 370.7 0 01130.6 204.1l60.6-49.6a23.9 23.9 0 006.9-28l-48-112A24.2 24.2 0 00122.6.6l-104 24A24 24 0 000 48c0 256.5 207.9 464 464 464a24 24 0 0023.4-18.6l24-104a24.3 24.3 0 00-14-27.6z"
      />
    </svg>
  )
}

export function Header() {
  const pathname = usePathname()
  // El menú se guarda abierto para la ruta actual: al navegar se cierra solo.
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenAt((typeof v === "function" ? v(open) : v) ? pathname : null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <header className="relative z-40 font-lato">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-2 focus:text-navy">
        Saltar al contenido
      </a>
      {/* Barra superior */}
      <div className="bg-navy text-white">
        <div className="mx-auto flex h-[46px] max-w-[1440px] items-center justify-between px-4 md:px-[10px]">
          <ul className="hidden items-center gap-7 text-[14px] md:flex">
            <li>
              <a href={FIRM.phoneHref} className="flex items-center gap-3 hover:text-gold">
                <Phone />
                {FIRM.phone}
              </a>
            </li>
            <li>
              <a href={FIRM.mobileHref} className="flex items-center gap-3 hover:text-gold">
                <Phone />
                {FIRM.mobile}
              </a>
            </li>
          </ul>
          <div className="ml-auto">
            <Social />
          </div>
        </div>
      </div>
      {/* Navegación */}
      <div className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
        <div className="mx-auto flex h-[88px] max-w-[1300px] items-center justify-between px-5 md:h-[130px] md:px-[50px]">
          <Link prefetch={false} href="/" aria-label="Morín Hernández Abogados, inicio" className="block w-[200px] md:w-[340px] xl:w-[515px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase(LOGO)} srcSet={`${withBase(LOGO.replace(".webp", "-480w.webp"))} 480w, ${withBase(LOGO.replace(".webp", "-800w.webp"))} 800w, ${withBase(LOGO)} 1200w`} sizes="(max-width: 767px) 200px, (max-width: 1279px) 340px, 515px" alt="Morín Hernández Abogados · Asesores · Consultores" width={1024} height={173} className="h-auto w-full" fetchPriority="high" />
          </Link>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-[30px] text-[15px] text-navy">
              {NAV.map((item) => (
                <li key={item.href} className="group relative">
                  <Link prefetch={false}
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="flex items-center gap-1.5 py-3 hover:text-gold-dark aria-[current=page]:text-gold-dark"
                  >
                    {item.text}
                    {"sub" in item && (
                      <svg viewBox="0 0 10 6" className="size-2.5" aria-hidden="true">
                        <path d="M0 0l5 6 5-6z" fill="currentColor" />
                      </svg>
                    )}
                  </Link>
                  {"sub" in item && (
                    <ul className="invisible absolute top-full left-0 z-50 w-60 bg-white py-2 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      {item.sub.map((s) => (
                        <li key={s.href}>
                          <Link prefetch={false} href={s.href} className="block px-5 py-2.5 text-[14px] hover:bg-[#f4f6f8] hover:text-gold-dark">
                            {s.text}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li>
                <Link prefetch={false} href="/contacto/" className="ml-2 flex items-center gap-2 bg-gold px-10 py-3.5 text-[15px] font-medium text-navy hover:brightness-105">
                  Contacto
                  <svg viewBox="0 0 448 512" className="size-3" aria-hidden="true">
                    <path fill="currentColor" d="M190.5 66.9l22.2-22.2a23.9 23.9 0 0133.9 0L441 239a23.9 23.9 0 010 33.9L246.6 467.3a23.9 23.9 0 01-33.9 0l-22.2-22.2a24 24 0 01.4-34.3L311.4 296H24c-13.3 0-24-10.7-24-24v-32c0-13.3 10.7-24 24-24h287.4L190.9 101.2c-9.8-9.3-10-24.8-.4-34.3z" />
                  </svg>
                </Link>
              </li>
            </ul>
          </nav>
          <button
            type="button"
            className="grid size-12 place-items-center text-navy lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
        {open && (
          <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-[#e5e9ee] bg-white lg:hidden">
            <ul className="px-5 py-3 text-[16px] text-navy">
              {NAV.map((item) => (
                <li key={item.href} className="border-b border-[#eef1f4] last:border-0">
                  <Link prefetch={false} href={item.href} className="block py-3.5" aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.text}
                  </Link>
                  {"sub" in item && (
                    <ul className="pb-2 pl-4 text-[15px]">
                      {item.sub.map((s) => (
                        <li key={s.href}>
                          <Link prefetch={false} href={s.href} className="block py-2.5 text-[#33506a]">
                            {s.text}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li className="pt-3">
                <Link prefetch={false} href="/contacto/" className="block bg-gold py-3.5 text-center font-medium text-navy">
                  Contacto
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  )
}
