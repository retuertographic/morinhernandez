import { BASE_PATH } from "@/lib/site"

/** Añade la ruta base a href, src y url() internos de HTML/CSS importados de WordPress. */
export function rebase(html: string): string {
  if (!BASE_PATH) return html
  return html
    .replace(/(href|src)="\/(?!\/)/g, `$1="${BASE_PATH}/`)
    .replace(/url\("\/(?!\/)/g, `url("${BASE_PATH}/`)
}
