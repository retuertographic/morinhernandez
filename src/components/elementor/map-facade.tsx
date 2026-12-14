"use client"

import { useState } from "react"
import { MapPin } from "lucide-react"

export function MapFacade({ src, title }: { src: string; title: string }) {
  const [on, setOn] = useState(false)
  if (on)
    return (
      <iframe
        title={title}
        src={src}
        className="block h-[400px] w-full border-0"
        referrerPolicy="no-referrer-when-downgrade"
      />
    )
  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      className="flex h-[400px] w-full flex-col items-center justify-center gap-3 bg-[#eef1f4] p-6 text-center text-[#003c64] transition-colors hover:bg-[#e3e8ee]"
    >
      <MapPin className="size-10" aria-hidden />
      <span className="max-w-md text-base font-semibold">{title}</span>
      <span className="rounded bg-[#003c64] px-4 py-2 text-sm font-semibold text-white">Ver mapa</span>
    </button>
  )
}
