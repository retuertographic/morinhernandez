import { BlogPage, blogMeta } from "@/components/sites/morinhernandez/blog-page"
import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({ ...blogMeta, path: "/blog/" })

export default function Blog() {
  return <BlogPage page={1} />
}
