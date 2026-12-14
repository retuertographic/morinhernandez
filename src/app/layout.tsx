import fs from "node:fs"
import path from "node:path"

import type { Metadata, Viewport } from "next"
import { Lato, Playfair_Display, Roboto } from "next/font/google"

import { firmSchema, JsonLd } from "@/components/json-ld"
import { CitaModal } from "@/components/sites/morinhernandez/cita-modal"
import { Footer } from "@/components/sites/morinhernandez/footer"
import { Header } from "@/components/sites/morinhernandez/header"
import { MobileBar } from "@/components/sites/morinhernandez/mobile-bar"
import { WhatsappFloat } from "@/components/sites/morinhernandez/whatsapp-float"
import { FIRM, SITE_URL } from "@/lib/site"

import "./globals.css"

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
})
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", display: "swap", preload: false })
const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-roboto",
  display: "swap",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: "Abogados en Santa Cruz de Tenerife | Morín Hernández",
    template: "%s",
  },
  description:
    "Despacho de abogados en Santa Cruz de Tenerife. Derecho civil, penal, laboral y mercantil, accidentes de tráfico y laborales. Atención en Canarias.",
  applicationName: FIRM.name,
  openGraph: { siteName: FIRM.name, locale: "es_ES", type: "website" },
}

export const viewport: Viewport = { themeColor: "#003c64", width: "device-width", initialScale: 1 }

// Correcciones de contraste medidas con axe (scripts/contrast-fix.cjs).
const contrastCss = (() => {
  try {
    return fs.readFileSync(path.join(process.cwd(), "src", "data", "contrast.css"), "utf8")
  } catch {
    return ""
  }
})()

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${playfair.variable} ${lato.variable} ${roboto.variable}`}>
      <body className="pb-14 md:pb-0">
        <Header />
        <main id="contenido">{children}</main>
        <Footer />
        <WhatsappFloat />
        <MobileBar />
        <CitaModal />
        <JsonLd data={firmSchema} />
        {contrastCss && <style id="contrast-fix" dangerouslySetInnerHTML={{ __html: contrastCss }} />}
      </body>
    </html>
  )
}
