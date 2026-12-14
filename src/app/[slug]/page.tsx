import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ElementorTree } from "@/components/elementor/render"
import { ServiceExtras } from "@/components/sites/morinhernandez/service-extras"
import { PostView } from "@/components/sites/morinhernandez/post-view"
import { ELEMENTOR_SLUGS, getLegalHtml, getPage, getPost, LEGAL, type LegalSlug, posts } from "@/lib/content"
import { rebase } from "@/lib/html"
import { AREAS } from "@/lib/novedades"
import { pageMeta } from "@/lib/seo"

export const dynamicParams = false

export function generateStaticParams() {
  return [...ELEMENTOR_SLUGS, ...Object.keys(LEGAL), ...posts.map((p) => p.slug)].map((slug) => ({ slug }))
}

const isElementor = (s: string): s is (typeof ELEMENTOR_SLUGS)[number] => (ELEMENTOR_SLUGS as readonly string[]).includes(s)
const isLegal = (s: string): s is LegalSlug => s in LEGAL

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const path = `/${slug}/`
  if (isElementor(slug)) {
    const p = getPage(slug)
    return pageMeta({ title: p.seoTitle || `${p.title} | Morín Hernández Abogados`, description: p.description, path })
  }
  if (isLegal(slug)) return { ...pageMeta({ title: `${LEGAL[slug]} | Morín Hernández Abogados`, path }), robots: { index: false } }
  const post = getPost(slug)
  if (!post) return {}
  return pageMeta({
    title: post.seoTitle,
    description: post.description,
    path,
    image: post.image,
    type: "article",
    published: post.date,
    modified: post.modified,
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (isElementor(slug)) {
    const p = getPage(slug)
    if (AREAS[slug]) {
      // Páginas de servicio: preguntas frecuentes y WhatsApp antes de la banda final de contacto.
      return (
        <>
          <ElementorTree tree={p.tree.slice(0, -1)} css={p.css} hero />
          <ServiceExtras slug={slug} />
          <ElementorTree tree={p.tree.slice(-1)} css="" />
        </>
      )
    }
    return <ElementorTree tree={p.tree} css={p.css} hero />
  }
  if (isLegal(slug)) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-16">
        <h1 className="mb-8 font-serif text-[34px] text-navy">{LEGAL[slug]}</h1>
        <div className="prose-mh" dangerouslySetInnerHTML={{ __html: rebase(getLegalHtml(slug)) }} />
      </div>
    )
  }
  const post = getPost(slug)
  if (!post) notFound()
  return <PostView post={post} />
}
