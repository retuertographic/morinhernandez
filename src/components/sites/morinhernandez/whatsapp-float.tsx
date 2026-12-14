import { FIRM, whatsappLink } from "@/lib/site";

/** Botón flotante de WhatsApp (ya existía en la web original). */
export function WhatsappFloat() {
  return (
    <aside aria-label="Contacto rápido">
      <a
        href={whatsappLink(
          "Hola, me gustaría hacer una consulta al despacho Morín Hernández Abogados.",
        )}
        target="_blank"
        rel="noopener"
        aria-label={`Escribir por WhatsApp al ${FIRM.mobile}`}
        className="fixed right-4 bottom-4 z-50 hidden md:grid size-[60px] place-items-center rounded-full bg-[#25d366] text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)] transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
          <path
            fill="currentColor"
            d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6C28.7 8.6 23 3 16 3zm0 23.2c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.2-4.2-.3-.4c-1-1.6-1.5-3.5-1.5-5.4 0-5.8 4.7-10.5 10.6-10.5s10.6 4.7 10.6 10.5S21.9 26.2 16 26.2zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5s.1-.4 0-.6-.7-1.7-1-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"
          />
        </svg>
      </a>
    </aside>
  );
}
