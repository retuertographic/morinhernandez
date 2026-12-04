import Link from "next/link"

import { FIRM } from "@/lib/site"

export function Footer() {
  return (
    <footer className="bg-white font-sans">
      <div className="mx-auto flex max-w-[1300px] flex-col items-center gap-3 px-5 py-6 text-[13px] text-[#6b6b6b] md:flex-row md:justify-between md:px-[50px]">
        <p>© {new Date().getFullYear()} {FIRM.name}. Todos los derechos reservados.</p>
        <nav aria-label="Legal">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1">
            <li>
              <Link prefetch={false} href="/aviso-legal/" className="hover:text-navy">
                Aviso Legal
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/politica-de-privacidad/" className="hover:text-navy">
                Política de Privacidad
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/politica-de-cookies/" className="hover:text-navy">
                Política de Cookies
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
