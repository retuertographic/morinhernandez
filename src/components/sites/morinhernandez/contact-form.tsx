"use client"

import Link from "next/link"
import { useId, useState, type FormEvent } from "react"

import { FIRM, whatsappLink } from "@/lib/site"

interface Field {
  name: string
  type: string
  label: string
  placeholder: string
  required: boolean
  options: string[] | null
  html: string | null
}

const key = (name: string) => name.replace(/^form_fields\[|\]$/g, "")

/**
 * Formulario de consulta: abre WhatsApp con el mensaje ya escrito (la web es estática, sin servidor).
 * Como alternativa ofrece enviarlo por correo con el mismo texto.
 */
export function ContactForm({ fields, submit }: { fields: Field[]; submit: string }) {
  const id = useId()
  const [values, setValues] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }))

  const message = () => {
    const lines = ["Hola, les escribo desde la web de Morín Hernández Abogados."]
    for (const f of fields) {
      const k = key(f.name)
      if (f.type === "checkbox") continue
      const v = (values[k] || "").trim()
      if (v) lines.push(f.type === "textarea" ? `\n${v}` : `${f.label}: ${v}`)
    }
    return lines.join("\n")
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    window.open(whatsappLink(message()), "_blank", "noopener")
    setSent(true)
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 font-lato text-[15px] text-ink">
      {fields.map((f) => {
        const k = key(f.name)
        const fid = `${id}-${k}`
        if (f.type === "checkbox") {
          return (
            <label key={k} className="flex items-start gap-2 text-sm text-white/90">
              <input type="checkbox" required={f.required} className="mt-0.5 size-5 accent-[var(--gold)]" />
              <span>
                He leído y acepto la{" "}
                <Link prefetch={false} href="/politica-de-privacidad/" className="underline">
                  política de privacidad
                </Link>
              </span>
            </label>
          )
        }
        const common = {
          id: fid,
          name: k,
          placeholder: f.placeholder || f.label,
          required: f.required && f.type !== "email",
          value: values[k] || "",
          className: "e-field w-full rounded-[3px] border border-[#cfd6de] bg-white px-3 py-2.5 text-ink placeholder:text-[#6b7480]",
        }
        return (
          <div key={k}>
            <label htmlFor={fid} className="e-label mb-1 block text-[13px]">
              {f.label}
              {f.required && <span className="text-[#c94646]"> *</span>}
            </label>
            {f.type === "textarea" ? (
              <textarea {...common} rows={5} onChange={(e) => set(k, e.target.value)} />
            ) : (
              <input
                {...common}
                type={f.type}
                autoComplete={f.type === "email" ? "email" : f.type === "tel" ? "tel" : k === "name" ? "name" : undefined}
                onChange={(e) => set(k, e.target.value)}
              />
            )}
          </div>
        )
      })}
      <button type="submit" className="e-btn mt-1 min-h-11 w-full gap-2 text-[14px]">
        <svg viewBox="0 0 32 32" className="size-5" aria-hidden="true">
          <path
            fill="currentColor"
            d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6C28.7 8.6 23 3 16 3zm0 23.2c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.2-4.2-.3-.4c-1-1.6-1.5-3.5-1.5-5.4 0-5.8 4.7-10.5 10.6-10.5s10.6 4.7 10.6 10.5S21.9 26.2 16 26.2zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5s.1-.4 0-.6-.7-1.7-1-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"
          />
        </svg>
        {submit}
      </button>
      <p className="text-center text-sm text-current opacity-80">
        Se abrirá WhatsApp con su mensaje ya escrito. ¿Prefiere el correo?{" "}
        <a
          className="underline"
          href={`mailto:${FIRM.email}?subject=${encodeURIComponent("Consulta desde la web")}&body=${encodeURIComponent(message())}`}
        >
          Enviarlo por email
        </a>
        .
      </p>
      {sent && (
        <p role="status" className="rounded bg-white/10 p-3 text-center text-sm">
          Gracias. Si WhatsApp no se ha abierto, escríbanos al {FIRM.mobile} o llame al {FIRM.phone}.
        </p>
      )}
    </form>
  )
}
