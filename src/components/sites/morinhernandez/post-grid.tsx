import Link from "next/link"

import { PostCard } from "@/components/sites/morinhernandez/post-card"
import type { Post } from "@/types/content"

/** Rejilla de entradas con paginación /…/page/N/. */
export function PostGrid({ items, page, pages, base }: { items: Post[]; page: number; pages: number; base: string }) {
  const href = (n: number) => (n === 1 ? base : `${base}page/${n}/`)
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2)
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-16">
      <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => (
          <PostCard key={p.slug} post={p} priority={i < 3} />
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-14 flex flex-wrap items-center justify-center gap-2 font-lato text-[15px]">
          {page > 1 && (
            <Link prefetch={false} href={href(page - 1)} className="px-3 py-2 text-navy hover:underline">
              « Anterior
            </Link>
          )}
          {nums.map((n, i) => (
            <span key={n} className="flex items-center gap-2">
              {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden="true">…</span>}
              <Link prefetch={false}
                href={href(n)}
                aria-current={n === page ? "page" : undefined}
                className="grid min-w-10 place-items-center rounded px-3 py-2 text-navy hover:bg-[#eef2f6] aria-[current=page]:bg-navy aria-[current=page]:text-white"
              >
                {n}
              </Link>
            </span>
          ))}
          {page < pages && (
            <Link prefetch={false} href={href(page + 1)} className="px-3 py-2 text-navy hover:underline">
              Siguiente »
            </Link>
          )}
        </nav>
      )}
    </section>
  )
}
