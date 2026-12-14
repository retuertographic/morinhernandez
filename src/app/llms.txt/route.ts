import { ELEMENTOR_SLUGS, getPage, posts } from "@/lib/content"
import { absolute, FIRM } from "@/lib/site"

export const dynamic = "force-static"

/** llms.txt: resumen del despacho y mapa de contenidos para asistentes de IA. */
export function GET() {
  const pages = [["inicio", "/"] as const, ...ELEMENTOR_SLUGS.map((s) => [s, `/${s}/`] as const)].map(([s, path]) => {
    const p = getPage(s)
    return `- [${p.title}](${absolute(path)})${p.description ? `: ${p.description}` : ""}`
  })
  const recent = posts.slice(0, 40).map((p) => `- [${p.title}](${absolute(`/${p.slug}/`)})`)
  const body = `# ${FIRM.name}

> Despacho de abogados en ${FIRM.city} (Canarias). ${FIRM.legalTagline}. Derecho civil, penal, laboral y mercantil, accidentes de tráfico y accidentes laborales, para particulares y empresas de Canarias.

- Dirección: ${FIRM.address}, ${FIRM.postalCode} ${FIRM.city}
- Teléfono: ${FIRM.phone} · Móvil y WhatsApp: ${FIRM.mobile}
- Correo: ${FIRM.email}
- Horario: ${FIRM.hours}

## Páginas

${pages.join("\n")}

## Artículos recientes del blog

${recent.join("\n")}

[Todos los artículos](${absolute("/blog/")})
`
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
