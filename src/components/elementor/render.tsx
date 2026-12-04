import Link from "next/link"
import type { ReactNode } from "react"

import { Accordion } from "@/components/elementor/accordion"
import { ImageCarousel } from "@/components/elementor/image-carousel"
import { Svg } from "@/components/elementor/svg"
import { ContactForm } from "@/components/sites/morinhernandez/contact-form"
import { LatestPosts } from "@/components/sites/morinhernandez/latest-posts"
import { ReviewsSlider } from "@/components/sites/morinhernandez/reviews-slider"
import { imageSize } from "@/lib/content"
import { rebase } from "@/lib/html"
import { heroBackground, mobileBackgrounds, srcSet } from "@/lib/images"
import { withBase } from "@/lib/site"
import type { ContainerNode, ENode, WidgetNode } from "@/types/content"

function hideClass(n: ENode): string {
  return [...(n.hide || []).map((h) => `hide-${h}`), ...(n.cls || [])].join(" ")
}

/** Enlace interno con Link (añade la ruta base) o externo con <a>. */
export function SmartLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link href={href} className={className} aria-label={label}>
        {children}
      </Link>
    )
  }
  const external = /^https?:/.test(href)
  return (
    <a href={href} className={className} aria-label={label} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {children}
    </a>
  )
}

function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: rebase(html) }} />
}

function Img({ src, alt, w, h, priority }: { src: string; alt: string; w?: string | null; h?: string | null; priority?: boolean }) {
  const size = imageSize(src)
  const width = size?.[0] ?? (w ? Number(w) : undefined)
  const height = size?.[1] ?? (h ? Number(h) : undefined)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={withBase(src)}
      srcSet={srcSet(src)}
      sizes={width && width > 480 ? `(max-width: 767px) 100vw, ${Math.min(width, 1140)}px` : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      style={{ maxWidth: "100%", height: "auto" }}
    />
  )
}

function Heading({ n }: { n: WidgetNode }) {
  const Tag = (["h1", "h2", "h3", "h4", "h5", "h6", "p", "div", "span"].includes(n.tag || "") ? n.tag : "h2") as "h2"
  const inner = n.href ? <SmartLink href={n.href}>{n.text}</SmartLink> : n.text
  return <Tag className={`e-title${n.look ? ` look-${n.look}` : ""}`}>{inner}</Tag>
}

function Widget({ n }: { n: WidgetNode }) {
  switch (n.t) {
    case "heading":
      return <Heading n={n} />
    case "text-editor":
      return <Html html={n.html || ""} className="e-text" />
    case "button":
      // Botones sin destino en la web original («#»): llevan a la página de contacto.
      if (!n.href || n.href === "#") n = { ...n, href: "/contacto/" }
      return n.href ? (
        <SmartLink href={n.href} className="e-btn">
          <span>{n.text}</span>
          {n.icon && <Svg icon={n.icon} className="size-[0.9em]" />}
        </SmartLink>
      ) : (
        <span className="e-btn">{n.text}</span>
      )
    case "image":
      if (!n.src) return null
      return n.href ? (
        <SmartLink href={n.href}>
          <Img src={n.src} alt={n.alt || ""} w={n.w} h={n.h} />
        </SmartLink>
      ) : (
        <Img src={n.src} alt={n.alt || ""} w={n.w} h={n.h} />
      )
    case "icon-box": {
      const Tag = (n.tag && /^h[1-6]$/.test(n.tag) ? n.tag : "h3") as "h3"
      return (
        <div className="e-iconbox">
          {n.icon && (
            <span className="e-icon">
              <Svg icon={n.icon} />
            </span>
          )}
          <div className="e-iconbox-content">
            <Tag className={`e-title${n.look ? ` look-${n.look}` : ""}`}>{n.href ? <SmartLink href={n.href}>{n.title}</SmartLink> : n.title}</Tag>
            {n.desc && <div className="e-desc" dangerouslySetInnerHTML={{ __html: rebase(n.desc) }} />}
          </div>
        </div>
      )
    }
    case "icon-list":
      return (
        <ul className={`e-list${n.inline ? " inline" : ""}`}>
          {(n.items || []).map((it, i) => {
            const body = (
              <>
                {it.icon && (
                  <span className="e-icon">
                    <Svg icon={it.icon} />
                  </span>
                )}
                {it.text && <span className="e-text">{it.text}</span>}
              </>
            )
            return (
              <li key={i}>
                {it.href ? (
                  <SmartLink href={it.href} className="flex items-start gap-2" label={it.text ? undefined : it.icon?.name || undefined}>
                    {body}
                  </SmartLink>
                ) : (
                  body
                )}
              </li>
            )
          })}
        </ul>
      )
    case "nested-accordion":
    case "accordion":
      return <Accordion items={(n.items || []).map((i) => ({ title: i.title || "", html: rebase(i.html || "") }))} />
    case "divider":
      return (
        <div className="e-divider">
          <div className="e-sep">
            {n.text && <h2 className="e-title">{n.text}</h2>}
            {!n.text && n.icon && (
              <span className="e-icon">
                <Svg icon={n.icon} />
              </span>
            )}
          </div>
        </div>
      )
    case "icon":
      return n.icon ? (
        <span className="e-icon">
          {n.href ? (
            <SmartLink href={n.href}>
              <Svg icon={n.icon} />
            </SmartLink>
          ) : (
            <Svg icon={n.icon} />
          )}
        </span>
      ) : null
    case "counter":
      return (
        <div className="e-counter flex flex-col items-center text-center">
          <div className="e-num">
            {n.prefix}
            {Number(n.to || 0).toLocaleString("en-US")}
            {n.suffix}
          </div>
          <div className="e-title">{n.title}</div>
        </div>
      )
    case "image-carousel":
      return <ImageCarousel images={(n.images || []).map((i) => ({ ...i, src: withBase(i.src), size: imageSize(i.src), srcSet: srcSet(i.src) }))} />
    case "blockquote":
      return (
        <blockquote className="e-quote">
          {n.html ? <p className="e-text" dangerouslySetInnerHTML={{ __html: n.html }} /> : <p className="e-text">{n.text}</p>}
          {n.author && <cite className="e-author">{n.author}</cite>}
        </blockquote>
      )
    case "google_maps":
      return (
        <iframe
          title={n.q || "Mapa"}
          src={n.src}
          loading="lazy"
          className="block h-[400px] w-full border-0"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )
    case "social-icons":
      return (
        <div className="flex flex-wrap justify-center gap-3">
          {(n.items || []).map((it, i) =>
            it.href && it.icon ? (
              <SmartLink key={i} href={it.href} className="e-icon" label={it.label || it.icon.name || "Red social"}>
                <Svg icon={it.icon} />
              </SmartLink>
            ) : null,
          )}
        </div>
      )
    case "form":
      return <ContactForm fields={n.fields || []} submit={n.submit || "Enviar"} />
    case "posts":
      return <LatestPosts count={n.count || 3} />
    case "menu-anchor":
      return <span id={n.anchor} className="block scroll-mt-28" />
    case "shortcode":
    case "html":
    case "Google":
    case "":
      return <ReviewsSlider />
    default:
      return null
  }
}

function Container({ n }: { n: ContainerNode }) {
  const kids = n.ch.map((c) => <Node key={c.id} n={c} />)
  return (
    <div data-e={n.id} id={n.anchor} className={`e-con ${n.boxed ? "e-boxed" : ""} ${hideClass(n)}`}>
      {n.boxed ? <div className="e-inner">{kids}</div> : kids}
    </div>
  )
}

export function Node({ n }: { n: ENode }) {
  if (n.t === "c") return <Container n={n as ContainerNode} />
  return (
    <div data-e={n.id} id={n.t === "menu-anchor" ? undefined : n.anchor} className={`e-w e-w-${n.t} ${hideClass(n)}`}>
      <Widget n={n as WidgetNode} />
    </div>
  )
}

/** Página completa: CSS de la página (convertido de Elementor) + árbol de bloques. */
export function ElementorTree({ tree, css, hero = false }: { tree: ENode[]; css: string; hero?: boolean }) {
  const bg = hero && tree[0] ? heroBackground(css, tree[0].id) : null
  return (
    <>
      {bg && bg.mobile && <link rel="preload" as="image" href={withBase(bg.mobile)} media="(max-width: 767px)" fetchPriority="high" />}
      {bg && <link rel="preload" as="image" href={withBase(bg.src)} media={bg.mobile ? "(min-width: 768px)" : undefined} fetchPriority="high" />}
      <style dangerouslySetInnerHTML={{ __html: rebase(mobileBackgrounds(css)) }} />
      {tree.map((n) => (
        <Node key={n.id} n={n} />
      ))}
    </>
  )
}
