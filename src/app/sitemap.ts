import type { MetadataRoute } from "next"

import { categories, ELEMENTOR_SLUGS, getPage, posts, postsInCategory } from "@/lib/content"
import { absolute } from "@/lib/site"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const home = getPage("inicio")
  return [
    { url: absolute("/"), lastModified: home.modified, priority: 1 },
    ...ELEMENTOR_SLUGS.map((s) => ({ url: absolute(`/${s}/`), lastModified: getPage(s).modified, priority: 0.8 })),
    { url: absolute("/blog/"), lastModified: posts[0]?.modified, priority: 0.7 },
    ...posts.map((p) => ({ url: absolute(`/${p.slug}/`), lastModified: p.modified, priority: 0.6 })),
    ...categories
      .filter((c) => postsInCategory(c.path).length > 0)
      .map((c) => ({ url: absolute(`/category/${c.path}/`), priority: 0.3 })),
  ]
}
