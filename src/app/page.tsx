import { ElementorTree } from "@/components/elementor/render"
import { getPage } from "@/lib/content"
import { pageMeta } from "@/lib/seo"

const page = getPage("inicio")

export const metadata = pageMeta({
  title: page.seoTitle || "Abogados en Santa Cruz de Tenerife | Morín Hernández",
  description: page.description,
  path: "/",
})

export default function Home() {
  return <ElementorTree tree={page.tree} css={page.css} hero />
}
