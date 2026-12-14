import { absolute, FIRM } from "@/lib/site"

/** Datos estructurados (schema.org) incrustados como JSON-LD. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}

export const firmSchema = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  "@id": absolute("/#despacho"),
  name: FIRM.name,
  slogan: FIRM.legalTagline,
  url: absolute("/"),
  logo: absolute("/wp-content/uploads/2025/09/Diseno-sin-titulo.webp"),
  image: absolute("/wp-content/uploads/2025/10/Diseno-sin-titulo-4.webp"),
  telephone: "+34922202971",
  email: FIRM.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: FIRM.address,
    postalCode: FIRM.postalCode,
    addressLocality: FIRM.city,
    addressRegion: "Canarias",
    addressCountry: "ES",
  },
  areaServed: [{ "@type": "AdministrativeArea", name: "Islas Canarias" }],
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "09:00", closes: "17:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "09:00", closes: "14:00" },
  ],
  knowsAbout: ["Derecho civil", "Derecho penal", "Derecho laboral", "Derecho mercantil", "Accidentes de tráfico", "Accidentes laborales"],
  sameAs: [FIRM.instagram, FIRM.facebook, FIRM.linkedin],
}

export function breadcrumb(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
  }
}
