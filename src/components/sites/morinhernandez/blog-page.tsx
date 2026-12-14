import { ElementorTree } from "@/components/elementor/render"
import { BlogBrowser } from "@/components/sites/morinhernandez/blog-browser"
import { PostGrid } from "@/components/sites/morinhernandez/post-grid"
import { getPage, pageCount, posts, POSTS_PER_PAGE } from "@/lib/content"
import type { ContainerNode, ENode, WidgetNode } from "@/types/content"

const blog = getPage("blog")

/** Copia un bloque cambiando textos (la web publicada tiene textos más recientes que los datos de Elementor). */
function retext(n: ENode, map: Record<string, string>): ENode {
  let s = JSON.stringify(n)
  for (const [a, b] of Object.entries(map)) s = s.split(JSON.stringify(a).slice(1, -1)).join(JSON.stringify(b).slice(1, -1))
  return JSON.parse(s) as ENode
}

const hero = retext(JSON.parse(JSON.stringify(blog.tree[0]).replace('"tag":"h3"', '"tag":"p"')) as ENode, {
  "Noticias, artículos y análisis sobre las áreas del derecho que más te interesan.":
    "Noticias, artículos y análisis para comprender sus derechos y las opciones legales disponibles.",
})
const ctaNode = blog.tree.find((n) => JSON.stringify(n).includes("asesoramiento legal"))

/** Banda final «¿Necesita asesoramiento…?» con los textos de la web publicada. */
export function CtaBand({ title, text, button }: { title: string; text: string; button: string }) {
  if (!ctaNode) return null
  const node = retext(ctaNode, {
    "¿Necesitas asesoramiento legal?": title,
    "Cada caso es distinto. Cuéntanos tu situación y te diremos cómo ayudarte desde el primer momento": text,
    "Solicitar consulta": button,
  })
  const link = (n: ENode) => {
    if (n.t === "button") (n as WidgetNode).href = "/contacto/"
    if (n.t === "c") (n as ContainerNode).ch.forEach(link)
  }
  link(node)
  return <ElementorTree tree={[node]} css={blog.css} />
}

export function BlogPage({ page }: { page: number }) {
  const items = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)
  return (
    <>
      <ElementorTree tree={[hero]} css={blog.css} hero />
      <BlogBrowser>
        <PostGrid items={items} page={page} pages={pageCount(posts.length)} base="/blog/" />
      </BlogBrowser>
      <CtaBand
        title="¿Necesita asesoramiento legal?"
        text="Cada caso es distinto. Cuéntenos su situación para estudiar las opciones legales disponibles."
        button="Solicitar consulta"
      />
    </>
  )
}

export const blogMeta = { title: blog.seoTitle || "Actualidad jurídica | Morín Hernández Abogados", description: blog.description }
