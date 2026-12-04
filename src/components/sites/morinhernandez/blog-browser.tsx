"use client"

import Link from "next/link"
import { useMemo, useRef, useState, type ReactNode } from "react"

import { withBase } from "@/lib/site"

interface Item {
  s: string
  t: string
  e: string
  c: string[]
  d: string
  i: string | null
}

/** Áreas del filtro: prefijos de categoría del blog original. */
const AREAS = [
  { label: "Civil", cats: ["derecho-civil"] },
  { label: "Familia", cats: ["derecho/derecho-de-familia", "derecho-civil/divorcio", "derecho-civil/menores"] },
  { label: "Herencias", cats: ["derecho-civil/herencia", "derecho/derecho-de-sucesiones"] },
  { label: "Penal", cats: ["derecho-penal"] },
  { label: "Laboral", cats: ["derecho-laboral"] },
  { label: "Accidentes", cats: ["accidentes-responsabilidad-civil"] },
  { label: "Administrativo", cats: ["administrativo"] },
]

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const PAGE = 18

/** Novedad: buscador instantáneo y filtros por área sobre los 436 artículos (sin servidor). */
export function BlogBrowser({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState<Item[] | null>(null)
  const [q, setQ] = useState("")
  const [area, setArea] = useState<number | null>(null)
  const [shown, setShown] = useState(PAGE)
  const loading = useRef(false)

  const load = () => {
    if (index || loading.current) return
    loading.current = true
    fetch(withBase("/buscar.json"))
      .then((r) => r.json() as Promise<Item[]>)
      .then(setIndex)
      .catch(() => (loading.current = false))
  }

  const active = q.trim().length > 1 || area !== null
  const results = useMemo(() => {
    if (!index || !active) return []
    const words = norm(q).split(/\s+/).filter((w) => w.length > 1)
    return index.filter((it) => {
      if (area !== null && !it.c.some((c) => AREAS[area].cats.some((a) => c === a || c.startsWith(`${a}/`)))) return false
      const hay = norm(`${it.t} ${it.e}`)
      return words.every((w) => hay.includes(w))
    })
  }, [index, q, area, active])

  return (
    <>
      <div className="mx-auto max-w-[1140px] px-5 pt-12">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="rounded-lg bg-white p-5 shadow-[0_0_10px_rgba(0,0,0,0.12)] md:p-6">
          <label htmlFor="buscar-blog" className="font-lato text-[15px] font-bold text-navy">
            Buscar en el blog
          </label>
          <div className="mt-2 flex items-center gap-2 rounded border border-[#cfd6de] px-3 focus-within:border-navy">
            <svg viewBox="0 0 24 24" className="size-5 flex-none text-[#5b6670]" aria-hidden="true">
              <path d="M11 4a7 7 0 105.3 11.6L21 20.3M11 4a7 7 0 010 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              id="buscar-blog"
              type="search"
              value={q}
              onFocus={load}
              onChange={(e) => {
                load()
                setQ(e.target.value)
                setShown(PAGE)
              }}
              placeholder="Despido, herencia, custodia, accidente…"
              className="min-h-12 w-full bg-transparent font-lato text-[16px] text-ink outline-none placeholder:text-[#6b7480]"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por área">
            {AREAS.map((a, i) => (
              <button
                key={a.label}
                type="button"
                aria-pressed={area === i}
                onClick={() => {
                  load()
                  setArea(area === i ? null : i)
                  setShown(PAGE)
                }}
                className="min-h-10 rounded-full border border-navy px-4 font-lato text-[14px] text-navy aria-pressed:bg-navy aria-pressed:text-white"
              >
                {a.label}
              </button>
            ))}
          </div>
        </form>
        <p className="sr-only" aria-live="polite">
          {active && index ? `${results.length} artículos encontrados` : ""}
        </p>
      </div>
      {active ? (
        <section className="mx-auto max-w-[1140px] px-5 py-10" aria-label="Resultados de la búsqueda">
          {!index ? (
            <p className="font-lato text-navy">Cargando artículos…</p>
          ) : results.length === 0 ? (
            <p className="font-lato text-navy">No hay artículos con esos términos. Pruebe con otra palabra o escríbanos y le orientamos.</p>
          ) : (
            <>
              <p className="mb-6 font-lato text-[15px] text-ink">
                {results.length} {results.length === 1 ? "artículo" : "artículos"}
              </p>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, shown).map((it) => (
                  <li key={it.s} className="flex flex-col overflow-hidden rounded-[3px] bg-white shadow-[0_0_10px_rgba(0,0,0,0.15)]">
                    {it.i && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={withBase(it.i.replace(/\.webp$/, "-480w.webp"))} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full bg-[#e9edf1] object-cover" onError={(e) => (e.currentTarget.src = withBase(it.i || ""))} />
                    )}
                    <div className="flex flex-1 flex-col px-6 py-5">
                      <h2 className="text-[18px] leading-[1.25] font-semibold text-navy">
                        <Link prefetch={false} href={`/${it.s}/`} className="hover:underline">
                          {it.t}
                        </Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[#444]">{it.e}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {shown < results.length && (
                <div className="mt-8 text-center">
                  <button type="button" onClick={() => setShown(shown + PAGE)} className="e-btn min-h-11 !text-navy">
                    Mostrar más artículos
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      ) : (
        children
      )}
    </>
  )
}
