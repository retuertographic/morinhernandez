import { JsonLd } from "@/components/json-ld"
import { WaIcon } from "@/components/sites/morinhernandez/wa-icon"
import { AREAS } from "@/lib/novedades"
import { FIRM, whatsappLink } from "@/lib/site"

/** Novedad: preguntas frecuentes del área y consulta por WhatsApp con el mensaje ya escrito. */
export function ServiceExtras({ slug }: { slug: string }) {
  const area = AREAS[slug]
  if (!area) return null
  return (
    <section className="bg-[#f5f1e8] px-5 py-16 md:py-20" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-[1140px] gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        <div>
          <h2 id="faq-title" className="font-serif text-[30px] leading-tight font-semibold text-navy md:text-[38px]">
            Preguntas frecuentes
          </h2>
          <div className="mt-8 divide-y divide-[#e2d9c3] border-y border-[#e2d9c3]">
            {area.faq.map((f, i) => (
              <details key={i} className="group py-1" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-lato text-[17px] font-bold text-navy [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <svg viewBox="0 0 24 24" className="size-5 flex-none text-gold-dark transition-transform group-open:rotate-45" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </summary>
                <p className="pb-5 font-lato text-[16px] leading-relaxed text-ink">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
        <aside className="self-start rounded-lg bg-navy p-7 text-white shadow-[0_8px_24px_rgba(0,60,100,0.25)] lg:sticky lg:top-6">
          <p className="font-serif text-[24px] leading-snug text-gold">{area.tu ? "¿Prefieres contarlo por escrito?" : "¿Prefiere contarlo por escrito?"}</p>
          <p className="mt-3 font-lato text-[15px] leading-relaxed text-white/90">
            {area.tu
              ? "Escríbenos por WhatsApp: el mensaje se abre ya preparado y solo tienes que añadir los detalles de tu caso."
              : "Escríbanos por WhatsApp: el mensaje se abre ya preparado y solo tiene que añadir los detalles de su caso."}
          </p>
          <a
            href={whatsappLink(area.msg)}
            target="_blank"
            rel="noopener"
            className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded bg-[#25d366] px-4 py-3 text-center font-lato text-[15px] font-bold text-[#0b3d1f] hover:brightness-105"
          >
            <WaIcon />
            {area.cta}
          </a>
          <a href={FIRM.phoneHref} className="mt-3 flex min-h-12 items-center justify-center rounded border border-white/50 px-4 py-3 font-lato text-[15px] hover:bg-white/10">
            {area.tu ? "O llámanos al" : "O llámenos al"} {FIRM.phone}
          </a>
        </aside>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: area.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </section>
  )
}
