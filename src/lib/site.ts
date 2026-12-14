/** Datos del despacho y utilidades de rutas. */

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ""

/** URL pública completa (la da el workflow de publicación); sin barra final. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://morinhernandezabogados.es").replace(/\/$/, "")

/** Añade la ruta base a rutas internas sueltas (<a>, <img>, url()) que Next no prefija. */
export function withBase(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path
  return `${BASE_PATH}${path}`
}

/** URL absoluta para canonical, sitemap y Open Graph. */
export function absolute(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}

export const FIRM = {
  name: "Morín Hernández Abogados",
  legalTagline: "Abogados · Asesores · Consultores",
  phone: "922 202 971",
  phoneHref: "tel:+34922202971",
  mobile: "611 33 38 07",
  mobileHref: "tel:+34611333807",
  whatsapp: "34611333807",
  email: "morinhernandezabogados@gmail.com",
  address: "Calle Calderón de la Barca, 2",
  postalCode: "38005",
  hours: "Lunes a jueves de 9:00 a 17:00 · viernes de 9:00 a 14:00",
  city: "Santa Cruz de Tenerife",
  instagram: "https://www.instagram.com/morinhernandezabogados/",
  facebook: "https://www.facebook.com/morinhernandezabogados/?locale=es_ES",
  linkedin: "https://es.linkedin.com/company/mor%C3%ADn-hern%C3%A1ndez-abogados",
} as const

export const NAV = [
  { text: "Inicio", href: "/" },
  { text: "Empresas", href: "/empresas/" },
  { text: "Nosotros", href: "/nosotros/" },
  {
    text: "Áreas Prácticas",
    href: "/servicios/",
    sub: [
      { text: "Derecho Civil", href: "/abogado-civil-en-tenerife/" },
      { text: "Derecho Penal", href: "/abogado-penalista-en-tenerife/" },
      { text: "Derecho Laboral", href: "/abogado-laboral-en-tenerife/" },
      { text: "Derecho Mercantil", href: "/abogado-mercantil-en-tenerife/" },
      { text: "Accidentes de tráfico", href: "/accidentes-de-trafico-en-tenerife/" },
      { text: "Accidentes Laborales", href: "/accidentes-laborales-en-tenerife/" },
    ],
  },
  { text: "Blog", href: "/blog/" },
] as const

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${FIRM.whatsapp}?text=${encodeURIComponent(message)}`
}
