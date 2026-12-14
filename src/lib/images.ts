import { imageSize } from "@/lib/content"
import { withBase } from "@/lib/site"

const WIDTHS = [480, 800]

/** srcset con las variantes de scripts/image-variants.py (480w, 800w) más el original. */
export function srcSet(src: string): string | undefined {
  const size = imageSize(src)
  if (!size || !src.endsWith(".webp")) return undefined
  const [w] = size
  const variants = WIDTHS.filter((v) => v < w * 0.9).map((v) => `${withBase(src.replace(/\.webp$/, `-${v}w.webp`))} ${v}w`)
  if (!variants.length) return undefined
  return [...variants, `${withBase(src)} ${w}w`].join(", ")
}

/**
 * Fondos de Elementor: en móvil usa la variante de 800 px en vez de la imagen de 1920 px.
 * Añade al CSS de la página reglas @media(max-width:767px) con la variante.
 */
export function mobileBackgrounds(css: string): string {
  const extra: string[] = []
  for (const m of css.matchAll(/(\[data-e="[0-9a-f]+"\])\{[^}]*background-image:url\("?([^")]+\.webp)"?\)/g)) {
    const [, sel, src] = m
    const size = imageSize(src)
    if (size && size[0] > 900) extra.push(`${sel}{background-image:url("${src.replace(/\.webp$/, "-800w.webp")}")}`)
  }
  return extra.length ? `${css}@media(max-width:767px){${extra.join("")}}` : css
}

/** Fondo del primer bloque de la página (la imagen grande que se ve al entrar), para precargarlo. */
export function heroBackground(css: string, id: string): { src: string; mobile: string | null } | null {
  const m = css.match(new RegExp(`\\[data-e="${id}"\\]\\{[^}]*background-image:url\\("?([^")]+\\.webp)"?\\)`))
  if (!m) return null
  const size = imageSize(m[1])
  return { src: m[1], mobile: size && size[0] > 900 ? m[1].replace(/\.webp$/, "-800w.webp") : null }
}
