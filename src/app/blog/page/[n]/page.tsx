import type { Metadata } from "next"

import { BlogPage, blogMeta } from "@/components/sites/morinhernandez/blog-page"
import { pageCount, posts } from "@/lib/content"
import { pageMeta } from "@/lib/seo"

export const dynamicParams = false

export function generateStaticParams() {
  return Array.from({ length: pageCount(posts.length) - 1 }, (_, i) => ({ n: String(i + 2) }))
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params
  return pageMeta({ title: `${blogMeta.title} · Página ${n}`, description: blogMeta.description, path: `/blog/page/${n}/` })
}

export default async function BlogN({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  return <BlogPage page={Number(n)} />
}
