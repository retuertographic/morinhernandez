import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PostGrid } from "@/components/sites/morinhernandez/post-grid"
import { categories, getCategory, pageCount, postsInCategory, POSTS_PER_PAGE } from "@/lib/content"
import { pageMeta } from "@/lib/seo"

export const dynamicParams = false

/** /category/<ruta>/ y /category/<ruta>/page/N/ (como en WordPress). */
export function generateStaticParams() {
  const out: { path: string[] }[] = []
  for (const c of categories) {
    const n = postsInCategory(c.path).length
    if (!n) continue
    out.push({ path: c.path.split("/") })
    for (let p = 2; p <= pageCount(n); p++) out.push({ path: [...c.path.split("/"), "page", String(p)] })
  }
  return out
}

function parse(path: string[]) {
  const i = path.indexOf("page")
  const page = i >= 0 ? Number(path[i + 1]) : 1
  const catPath = (i >= 0 ? path.slice(0, i) : path).join("/")
  return { page, catPath }
}

export async function generateMetadata({ params }: { params: Promise<{ path: string[] }> }): Promise<Metadata> {
  const { path } = await params
  const { page, catPath } = parse(path)
  const c = getCategory(catPath)
  if (!c) return {}
  return pageMeta({
    title: `${c.name}${page > 1 ? ` · Página ${page}` : ""} | Morín Hernández Abogados`,
    description: c.description || `Artículos de ${c.name} del blog de Morín Hernández Abogados, Santa Cruz de Tenerife.`,
    path: `/category/${path.join("/")}/`,
  })
}

export default async function CategoryPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const { page, catPath } = parse(path)
  const c = getCategory(catPath)
  if (!c) notFound()
  const all = postsInCategory(catPath)
  return (
    <>
      <header className="bg-navy px-5 py-16 text-center">
        <p className="font-lato text-sm tracking-[0.2em] text-white/80 uppercase">Categoría</p>
        <h1 className="mt-2 font-serif text-[34px] text-gold md:text-[42px]">{c.name}</h1>
        <p className="mt-3 font-lato text-white/85">{all.length} artículos</p>
      </header>
      <PostGrid
        items={all.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)}
        page={page}
        pages={pageCount(all.length)}
        base={`/category/${catPath}/`}
      />
    </>
  )
}
