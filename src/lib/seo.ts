import type { Metadata } from "next"

import { absolute } from "@/lib/site"

/** Metadatos por página: título, descripción, canonical y Open Graph con la URL pública. */
export function pageMeta({
  title,
  description,
  path,
  image,
  type = "website",
  published,
  modified,
}: {
  title: string
  description?: string | null
  path: string
  image?: string | null
  type?: "website" | "article"
  published?: string
  modified?: string
}): Metadata {
  const img = image ? absolute(image) : absolute("/wp-content/uploads/2025/10/Diseno-sin-titulo-4.webp")
  return {
    title,
    description: description || undefined,
    alternates: { canonical: absolute(path) },
    openGraph: {
      title,
      description: description || undefined,
      url: absolute(path),
      type,
      images: [{ url: img }],
      ...(type === "article" ? { publishedTime: published, modifiedTime: modified } : {}),
    },
    twitter: { card: "summary_large_image", title, description: description || undefined, images: [img] },
  }
}
