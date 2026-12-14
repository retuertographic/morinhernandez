import { posts } from "@/lib/content"

export const dynamic = "force-static"

/** Índice del buscador del blog: título, extracto, categorías e imagen de cada artículo. */
export function GET() {
  const index = posts.map((p) => ({ s: p.slug, t: p.title, e: p.excerpt.slice(0, 220), c: p.categories, d: p.date.slice(0, 10), i: p.image }))
  return Response.json(index)
}
