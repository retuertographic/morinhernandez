"use client"

import { useRef } from "react"

interface Slide {
  src: string
  alt: string
  size?: [number, number]
  srcSet?: string
}

/** Carrusel de imágenes con scroll-snap: deslizable en móvil, flechas en escritorio. */
export function ImageCarousel({ images }: { images: Slide[] }) {
  const track = useRef<HTMLDivElement>(null)
  const move = (dir: number) => {
    const el = track.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" })
  }
  return (
    <div className="e-carousel relative" role="region" aria-roledescription="carrusel" aria-label="Fotos del despacho">
      <div ref={track} tabIndex={0} className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth scroll-px-1 px-1 [scrollbar-width:none]">
        {images.map((im, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={im.src}
            srcSet={im.srcSet}
            sizes="(max-width: 767px) 50vw, 300px"
            alt={im.alt || `Despacho Morín Hernández, foto ${i + 1}`}
            width={im.size?.[0]}
            height={im.size?.[1]}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-[calc(50%-6px)] flex-none snap-start object-cover md:w-[calc(25%-9px)]"
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="Foto anterior"
        className="absolute top-1/2 left-0 grid size-11 -translate-y-1/2 place-items-center text-white md:-left-10"
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="Foto siguiente"
        className="absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center text-white md:-right-10"
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
    </div>
  )
}
