import type { Icon } from "@/types/content"

/** Icono SVG (Font Awesome) extraído de la web original. */
export function Svg({ icon, className }: { icon: Icon; className?: string }) {
  return (
    <svg viewBox={icon.vb} aria-hidden="true" focusable="false" className={className}>
      {icon.d.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}
