import fs from "node:fs"
import path from "node:path"

import categoriesData from "@/data/categories.json"
import postsData from "@/data/posts.json"
import reviewsData from "@/data/reviews.json"
import type { Category, ElementorPage, Post, Reviews } from "@/types/content"

const DATA = path.join(process.cwd(), "src", "data")

export const posts = postsData as Post[]
export const categories = categoriesData as Category[]
export const reviews = reviewsData as Reviews

export const POSTS_PER_PAGE = 9

/** Páginas hechas con Elementor que tienen su propia URL en la raíz (la portada y el blog van aparte). */
export const ELEMENTOR_SLUGS = [
  "empresas",
  "nosotros",
  "servicios",
  "contacto",
  "abogado-civil-en-tenerife",
  "abogado-penalista-en-tenerife",
  "abogado-laboral-en-tenerife",
  "abogado-mercantil-en-tenerife",
  "accidentes-de-trafico-en-tenerife",
  "accidentes-laborales-en-tenerife",
] as const

export const LEGAL = {
  "aviso-legal": "Aviso Legal",
  "politica-de-privacidad": "Política de Privacidad",
  "politica-de-cookies": "Política de Cookies",
} as const

export type LegalSlug = keyof typeof LEGAL

export function getPage(slug: string): ElementorPage {
  return JSON.parse(fs.readFileSync(path.join(DATA, "pages", `${slug}.json`), "utf8")) as ElementorPage
}

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug)
}

export function getPostHtml(slug: string): string {
  return fs.readFileSync(path.join(DATA, "post-content", `${slug}.html`), "utf8")
}

export function getLegalHtml(slug: LegalSlug): string {
  return fs.readFileSync(path.join(DATA, "legal", `${slug}.html`), "utf8")
}

export function getCategory(p: string): Category | undefined {
  return categories.find((c) => c.path === p)
}

export function postsInCategory(p: string): Post[] {
  return posts.filter((post) => post.categories.includes(p))
}

/** Nombre visible de la categoría principal de una entrada (la más específica). */
export function mainCategoryName(post: Post): string | undefined {
  const c = [...post.categories].sort((a, b) => b.split("/").length - a.split("/").length)[0]
  return c ? getCategory(c)?.name : undefined
}

let sizes: Record<string, [number, number]> | undefined

/** Ancho y alto de una imagen descargada (src/data/image-sizes.json, lo genera scripts/wp-import.py). */
export function imageSize(src: string): [number, number] | undefined {
  sizes ??= JSON.parse(fs.readFileSync(path.join(DATA, "image-sizes.json"), "utf8")) as Record<string, [number, number]>
  return sizes[src]
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / POSTS_PER_PAGE))
}
