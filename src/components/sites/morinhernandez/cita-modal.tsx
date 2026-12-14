"use client"

import Link from "next/link"
import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react"

import { WaIcon } from "@/components/sites/morinhernandez/wa-icon"
import { FIRM, whatsappLink } from "@/lib/site"

/**
 * Novedad: pedir cita en una ventana emergente (calendario → hora → datos) que se envía por WhatsApp.
 * Sin reservas ni huecos bloqueados: el visitante elige día y hora dentro del horario del despacho
 * y el despacho confirma la cita al responder el WhatsApp.
 *
 * Se abre desde cualquier enlace con `data-cita`, con la clase `e-btn` y la palabra «cita»,
 * o que apunte a `#cita` (también al cargar una página con `#cita` en la dirección).
 */

const DAYS_AHEAD = 60
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"]
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

/** Horario del despacho: lunes a jueves de 9:00 a 17:00 y viernes de 9:00 a 14:00 (última hora, media hora antes). */
function closingHour(day: number): number | null {
  if (day >= 1 && day <= 4) return 17
  if (day === 5) return 14
  return null
}

function timesFor(date: Date, now: Date): string[] {
  const close = closingHour(date.getDay())
  if (close === null) return []
  const sameDay = date.toDateString() === now.toDateString()
  const out: string[] = []
  for (let m = 9 * 60; m < close * 60; m += 30) {
    // Hoy solo se ofrecen horas con al menos una hora de margen.
    if (sameDay && m < now.getHours() * 60 + now.getMinutes() + 60) continue
    out.push(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`)
  }
  return out
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const longDate = (d: Date) => `${DAY_NAMES[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`

function isCitaTrigger(a: HTMLAnchorElement): boolean {
  if (a.dataset.cita !== undefined) return true
  if ((a.getAttribute("href") || "").endsWith("#cita")) return true
  return a.classList.contains("e-btn") && /\bcita\b/i.test(a.textContent || "")
}

type Step = 0 | 1 | 2

export function CitaModal() {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [now, setNow] = useState(() => new Date())
  const [step, setStep] = useState<Step>(0)
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))
  const [date, setDate] = useState<Date | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [data, setData] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    motivo: "",
  })
  const [sent, setSent] = useState(false)
  // El contenido depende de la fecha actual: se pinta solo al abrir (no en el HTML estático).
  const [shown, setShown] = useState(false)

  const open = useCallback(() => {
    const d = new Date()
    setNow(d)
    setSent(false)
    setShown(true)
    if (!date) setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    dialog.current?.showModal()
  }, [date])

  // Enlaces «Pedir cita» / «Solicitar cita» de toda la web (incluidos los del contenido clonado).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a")
      if (!a || !isCitaTrigger(a)) return
      e.preventDefault()
      open()
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [open])

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#cita") open()
    }
    onHash()
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [open])

  const today = startOfDay(now)
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + DAYS_AHEAD)

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const lead = (first.getDay() + 6) % 7
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))] as (Date | null)[]
  }, [month])

  const available = (d: Date) => d >= today && d <= last && timesFor(d, now).length > 0
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1)
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= last
  const times = date ? timesFor(date, now) : []

  const message = () =>
    [
      "Hola, les escribo desde la web de Morín Hernández Abogados. Me gustaría solicitar una cita.",
      "",
      `Fecha: ${date ? longDate(date) : ""}`,
      `Hora: ${time ?? ""}`,
      `Nombre: ${data.nombre.trim()}`,
      `Apellidos: ${data.apellidos.trim()}`,
      `Teléfono: ${data.telefono.trim()}`,
      `Motivo de la cita: ${data.motivo.trim()}`,
    ].join("\n")

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    window.open(whatsappLink(message()), "_blank", "noopener")
    setSent(true)
  }

  const close = () => dialog.current?.close()
  const set = (k: keyof typeof data) => (e: { target: { value: string } }) => setData((s) => ({ ...s, [k]: e.target.value }))
  const field = "w-full rounded-[3px] border border-[#cfd6de] bg-white px-3 py-2.5 text-ink placeholder:text-[#6b7480]"
  const steps = ["Día", "Hora", "Sus datos"]

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-t`}
      onClose={() => {
        if (window.location.hash === "#cita") history.replaceState(null, "", window.location.pathname + window.location.search)
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[min(100%-1.5rem,30rem)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-md bg-white p-0 font-lato text-ink shadow-2xl backdrop:bg-[#0f1c35]/70">
      {shown && (
        <>
          <div className="flex items-start justify-between gap-4 bg-navy px-5 py-4 text-white">
            <div>
              <h2 id={`${id}-t`} className="font-serif text-xl">
                Pedir cita
              </h2>
              <p className="mt-0.5 text-sm text-white/80">{FIRM.hours}</p>
            </div>
            <button type="button" onClick={close} aria-label="Cerrar" className="-mr-2 grid size-10 shrink-0 place-items-center rounded text-2xl leading-none hover:bg-white/10">
              ×
            </button>
          </div>

          <ol className="grid grid-cols-3 border-b border-[#e3e7ec] text-center text-[13px]">
            {steps.map((s, i) => {
              const reachable = i === 0 || (i === 1 && date) || (i === 2 && date && time)
              return (
                <li key={s}>
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => setStep(i as Step)}
                    aria-current={step === i ? "step" : undefined}
                    className={`w-full border-b-2 px-2 py-2.5 ${step === i ? "border-gold font-bold text-navy" : "border-transparent text-[#5b6573]"} disabled:opacity-50`}>
                    {i + 1}. {s}
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="p-5">
            {step === 0 && (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={!canPrev}
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                    aria-label="Mes anterior"
                    className="grid size-10 place-items-center rounded text-xl hover:bg-[#f1f3f6] disabled:opacity-30">
                    ‹
                  </button>
                  <p className="font-bold capitalize" aria-live="polite">
                    {MONTHS[month.getMonth()]} {month.getFullYear()}
                  </p>
                  <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                    aria-label="Mes siguiente"
                    className="grid size-10 place-items-center rounded text-xl hover:bg-[#f1f3f6] disabled:opacity-30">
                    ›
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-sm" role="grid">
                  {WEEKDAYS.map((w) => (
                    <span key={w} className="py-1 text-xs font-bold text-[#5b6573]" aria-hidden="true">
                      {w}
                    </span>
                  ))}
                  {cells.map((d, i) =>
                    d ? (
                      <button
                        key={i}
                        type="button"
                        disabled={!available(d)}
                        aria-label={longDate(d)}
                        aria-pressed={date?.getTime() === d.getTime()}
                        onClick={() => {
                          setDate(d)
                          setTime(null)
                          setStep(1)
                        }}
                        className={`aspect-square min-h-10 rounded ${
                          date?.getTime() === d.getTime() ? "bg-navy font-bold text-white" : "hover:bg-gold/20"
                        } ${d.getTime() === today.getTime() ? "ring-1 ring-gold" : ""} disabled:cursor-default disabled:bg-transparent disabled:text-[#b3bac3]`}>
                        {d.getDate()}
                      </button>
                    ) : (
                      <span key={i} />
                    ),
                  )}
                </div>
                <p className="mt-3 text-[13px] text-[#5b6573]">Elija un día de lunes a viernes.</p>
              </div>
            )}

            {step === 1 && date && (
              <div>
                <p className="mb-3 text-sm">
                  <span className="text-[#5b6573]">Día elegido:</span> <strong className="first-letter:uppercase">{longDate(date)}</strong>
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {times.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={time === t}
                      onClick={() => {
                        setTime(t)
                        setStep(2)
                      }}
                      className={`min-h-11 rounded border text-sm ${time === t ? "border-navy bg-navy font-bold text-white" : "border-[#cfd6de] hover:border-gold hover:bg-gold/10"}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setStep(0)} className="mt-4 text-sm text-navy underline">
                  Cambiar el día
                </button>
              </div>
            )}

            {step === 2 && date && time && (
              <form onSubmit={onSubmit} className="grid gap-4 text-[15px]">
                <p className="rounded bg-[#f4f6f9] px-3 py-2 text-sm">
                  <strong className="capitalize">{longDate(date)}</strong> a las <strong>{time}</strong>{" "}
                  <button type="button" onClick={() => setStep(0)} className="ml-1 text-navy underline">
                    Cambiar
                  </button>
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${id}-n`} className="mb-1 block text-[13px]">
                      Nombre<span className="text-[#c94646]"> *</span>
                    </label>
                    <input id={`${id}-n`} required autoComplete="given-name" value={data.nombre} onChange={set("nombre")} placeholder="Nombre" className={field} />
                  </div>
                  <div>
                    <label htmlFor={`${id}-a`} className="mb-1 block text-[13px]">
                      Apellidos<span className="text-[#c94646]"> *</span>
                    </label>
                    <input id={`${id}-a`} required autoComplete="family-name" value={data.apellidos} onChange={set("apellidos")} placeholder="Apellidos" className={field} />
                  </div>
                </div>
                <div>
                  <label htmlFor={`${id}-t2`} className="mb-1 block text-[13px]">
                    Teléfono<span className="text-[#c94646]"> *</span>
                  </label>
                  <input
                    id={`${id}-t2`}
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    minLength={9}
                    value={data.telefono}
                    onChange={set("telefono")}
                    placeholder="Teléfono"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-m`} className="mb-1 block text-[13px]">
                    Motivo de la cita<span className="text-[#c94646]"> *</span>
                  </label>
                  <textarea id={`${id}-m`} required rows={4} value={data.motivo} onChange={set("motivo")} placeholder="Cuéntenos brevemente su asunto" className={field} />
                </div>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" required className="mt-0.5 size-5 accent-[var(--navy)]" />
                  <span>
                    He leído y acepto la{" "}
                    <Link prefetch={false} href="/politica-de-privacidad/" onClick={close} className="underline">
                      política de privacidad
                    </Link>
                  </span>
                </label>
                <button type="submit" className="e-btn min-h-11 w-full gap-2 text-[14px]">
                  <WaIcon />
                  Enviar solicitud por WhatsApp
                </button>
                <p className="text-center text-[13px] text-[#5b6573]">Se abrirá WhatsApp con su solicitud ya escrita. El despacho le confirmará la cita.</p>
                {sent && (
                  <p role="status" className="rounded bg-[#eef7f0] p-3 text-center text-sm">
                    Gracias. Si WhatsApp no se ha abierto, escríbanos al {FIRM.mobile} o llame al {FIRM.phone}.
                  </p>
                )}
              </form>
            )}
          </div>
        </>
      )}
    </dialog>
  )
}
