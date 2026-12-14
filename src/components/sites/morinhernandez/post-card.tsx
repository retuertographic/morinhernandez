import Link from "next/link"

import { imageSize, mainCategoryName } from "@/lib/content"
import { srcSet } from "@/lib/images"
import { withBase } from "@/lib/site"
import type { Post } from "@/types/content"

/** Tarjeta de entrada como la del blog original (imagen, etiqueta de categoría, título, extracto). */
export function PostCard({ post, priority }: { post: Post; priority?: boolean }) {
  const size = post.image ? imageSize(post.image) : undefined
  const cat = mainCategoryName(post)
  return (
    <article className="group flex flex-col overflow-hidden rounded-[3px] bg-white shadow-[0_0_10px_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[0_0_20px_rgba(0,0,0,0.2)]">
      <Link prefetch={false} href={`/${post.slug}/`} className="relative block aspect-[16/9] overflow-hidden bg-[#e9edf1]" tabIndex={-1} aria-hidden="true">
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBase(post.image)}
            srcSet={srcSet(post.image)}
            sizes="(max-width: 767px) 100vw, 400px"
            alt=""
            width={size?.[0]}
            height={size?.[1]}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {cat && (
          <span className="absolute top-3 right-3 rounded-full bg-gold px-3 py-1 text-[12px] leading-none font-semibold tracking-wide text-navy uppercase">
            {cat}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-7 pt-6 pb-6">
        <h2 className="text-[19px] leading-[1.25] font-semibold text-navy">
          <Link prefetch={false} href={`/${post.slug}/`} className="hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-4 text-[13px] leading-relaxed text-[#444]">{post.excerpt}</p>
        <Link prefetch={false}
          href={`/${post.slug}/`}
          className="mt-auto pt-5 text-[12px] font-bold tracking-wide text-navy uppercase hover:underline"
          aria-label={`Más información sobre ${post.title}`}
        >
          Más información
        </Link>
      </div>
    </article>
  )
}
