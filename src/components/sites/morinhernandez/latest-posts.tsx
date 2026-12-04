import { PostCard } from "@/components/sites/morinhernandez/post-card"
import { posts } from "@/lib/content"

export function LatestPosts({ count = 3 }: { count?: number }) {
  return (
    <div className="grid w-full gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
      {posts.slice(0, count).map((p) => (
        <PostCard key={p.slug} post={p} />
      ))}
    </div>
  )
}
