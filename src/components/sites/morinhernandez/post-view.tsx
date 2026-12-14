import Link from "next/link"

import { breadcrumb, JsonLd } from "@/components/json-ld"
import { WaIcon } from "@/components/sites/morinhernandez/wa-icon"
import { CtaBand } from "@/components/sites/morinhernandez/blog-page"
import { Social } from "@/components/sites/morinhernandez/header"
import { getCategory, getPostHtml, imageSize, posts } from "@/lib/content"
import { rebase } from "@/lib/html"
import { srcSet } from "@/lib/images"
import { messageFor } from "@/lib/novedades"
import { absolute, FIRM, whatsappLink, withBase } from "@/lib/site"
import type { Post } from "@/types/content"

function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-")
  return `${d}/${m}/${y}`
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
function longDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-")
  return `${Number(d)} ${MONTHS[Number(m) - 1]}, ${y}`
}

/** Plantilla de entrada del blog (cabecera azul con título, imagen, fecha y categorías; barra lateral). */
export function PostView({ post }: { post: Post }) {
  const size = post.image ? imageSize(post.image) : undefined
  const cats = post.categories.map((c) => getCategory(c)).filter((c) => c !== undefined)
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 2)
  return (
    <article>
      <header className="bg-navy px-5 pt-14 pb-10 text-center md:pt-16">
        <h1 className="mx-auto max-w-[1100px] font-serif text-[26px] leading-[1.3] text-gold md:text-[32px]">{post.title}</h1>
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBase(post.image)}
            srcSet={srcSet(post.image)}
            sizes="(max-width: 767px) 100vw, 470px"
            alt=""
            width={size?.[0]}
            height={size?.[1]}
            fetchPriority="high"
            decoding="async"
            className="mx-auto mt-6 aspect-[16/10] w-full max-w-[470px] rounded object-cover shadow-[0_4px_18px_rgba(0,0,0,0.35)]"
          />
        )}
        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-lato text-[14px] text-white/90">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {cats.length > 0 && <span className="h-4 w-px bg-white/50" aria-hidden="true" />}
          {cats.map((c, i) => (
            <span key={c.path}>
              <Link prefetch={false} href={`/category/${c.path}/`} className="hover:text-gold">
                {c.name}
              </Link>
              {i < cats.length - 1 && ","}
            </span>
          ))}
        </p>
      </header>
      <div className="mx-auto grid max-w-[1180px] gap-12 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div>
          <div className="prose-mh" dangerouslySetInnerHTML={{ __html: rebase(getPostHtml(post.slug)) }} />
          {/* Novedad: consulta por WhatsApp con el artículo ya citado en el mensaje. */}
          <div className="mt-10 flex flex-col items-start gap-4 rounded-lg border border-[#e2d9c3] bg-[#f5f1e8] p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-lato text-[17px] font-bold text-navy">¿Le ha pasado algo parecido? Cuéntenos su caso.</p>
            <a
              href={whatsappLink(messageFor(`/${post.slug}/`, post.title))}
              target="_blank"
              rel="noopener"
              className="flex min-h-12 flex-none items-center gap-2 rounded bg-[#25d366] px-5 py-3 font-lato text-[15px] font-bold text-[#0b3d1f] hover:brightness-105"
            >
              <WaIcon />
              Consultar por WhatsApp
            </a>
          </div>
        </div>
        <aside className="flex flex-col gap-8" aria-label="Más artículos">
          {related.map((p) => (
            <article key={p.slug} className="rounded-[3px] bg-white shadow-[0_0_10px_rgba(0,0,0,0.15)]">
              <div className="px-5 pt-5 pb-4">
                <h2 className="text-[17px] leading-[1.2] font-semibold text-navy">
                  <Link prefetch={false} href={`/${p.slug}/`} className="hover:underline">
                    {p.title}
                  </Link>
                </h2>
                <p className="mt-3 line-clamp-3 text-[12px] leading-[1.6] text-[#444]">{p.excerpt}</p>
                <Link prefetch={false} href={`/${p.slug}/`} className="mt-3 inline-block text-[12px] font-bold text-navy uppercase hover:underline" aria-label={`Leer más: ${p.title}`}>
                  Leer más »
                </Link>
              </div>
              <p className="border-t border-[#eaeaea] px-5 py-3 text-[12px] text-[#5f5f5f]">
                <time dateTime={p.date}>{longDate(p.date)}</time>
              </p>
            </article>
          ))}
          <div className="text-center">
            <p className="font-lato text-[15px] font-bold tracking-wide text-navy uppercase">Síguenos en nuestras redes sociales</p>
            <div className="mt-3 flex justify-center">
              <Social className="size-7" linkClass="text-gold hover:text-gold-dark" />
            </div>
          </div>
        </aside>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.modified,
          mainEntityOfPage: absolute(`/${post.slug}/`),
          ...(post.image ? { image: absolute(post.image) } : {}),
          author: { "@type": "Organization", name: FIRM.name, url: absolute("/") },
          publisher: { "@id": absolute("/#despacho") },
          articleSection: cats.map((c) => c.name),
          inLanguage: "es",
        }}
      />
      <JsonLd
        data={breadcrumb([
          { name: "Inicio", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `/${post.slug}/` },
        ])}
      />
      <CtaBand
        title="¿Necesita asesoramiento jurídico?"
        text="Solicite una consulta para estudiar su caso y conocer las opciones legales disponibles."
        button="Solicitar cita ahora"
      />
    </article>
  )
}
