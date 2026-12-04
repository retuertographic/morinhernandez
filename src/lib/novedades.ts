/** Novedades de la web: mensajes de WhatsApp ya escritos por área y preguntas frecuentes por servicio. */

export interface Faq {
  q: string
  a: string
}

interface Area {
  /** Mensaje de WhatsApp que se abre ya escrito. */
  msg: string
  /** Texto del botón. */
  cta: string
  /** La página original tutea al visitante. */
  tu?: boolean
  faq: Faq[]
}

const HOLA = "Hola, les escribo desde la web de Morín Hernández Abogados."

export const AREAS: Record<string, Area> = {
  "abogado-civil-en-tenerife": {
    msg: `${HOLA} Quería consultar un asunto de derecho civil (herencia, familia, vivienda, contrato o impago). Les cuento:`,
    cta: "Consultar mi asunto civil por WhatsApp",
    faq: [
      {
        q: "¿En qué asuntos civiles pueden ayudarme?",
        a: "Asesoramos en herencias, separaciones y divorcios, custodia y pensiones, alquileres y compraventas, derechos reales (propiedad, servidumbres, copropiedad), contratos e impagos, tanto a particulares como a empresas.",
      },
      {
        q: "¿Qué documentación conviene llevar a la primera consulta?",
        a: "La que tenga relacionada con el asunto: contratos, escrituras, testamento, sentencias o convenios anteriores, burofaxes, facturas o comunicaciones recibidas. Con ella estudiamos la situación y le explicamos las opciones y los riesgos.",
      },
      {
        q: "¿Siempre hay que ir a juicio?",
        a: "No. Antes de acudir a los tribunales valoramos las posibilidades de acuerdo. Si no es posible, estudiamos la viabilidad de la vía judicial para que pueda decidir con información.",
      },
      {
        q: "¿Atienden asuntos de otras islas?",
        a: "Sí. El despacho está en Santa Cruz de Tenerife, en la calle Calderón de la Barca, 2, y atiende asuntos de todas las Islas Canarias.",
      },
    ],
  },
  "abogado-penalista-en-tenerife": {
    msg: `${HOLA} Necesito asesoramiento penal (citación, denuncia o procedimiento). Les cuento:`,
    cta: "Hablar con un penalista por WhatsApp",
    faq: [
      {
        q: "Me han citado a declarar como investigado, ¿qué hago?",
        a: "Contacte con un abogado antes de la declaración. Le explicamos su situación con claridad, revisamos la citación y le preparamos para declarar, y le acompañamos durante todo el proceso.",
      },
      {
        q: "¿Defienden también a víctimas de delitos?",
        a: "Sí. Además de la defensa del investigado o acusado, representamos a víctimas y familiares como acusación particular para que se investiguen los hechos, se depuren responsabilidades y se reclame la indemnización por los daños sufridos.",
      },
      {
        q: "¿En qué delitos intervienen?",
        a: "En todo tipo de delitos: contra las personas (lesiones, amenazas, violencia de género, acoso), contra el patrimonio (estafas, apropiación indebida, robos, usurpaciones), contra la seguridad vial y delitos económicos como insolvencias punibles, administración desleal o falsedad documental.",
      },
      {
        q: "¿Qué debo llevar a la consulta?",
        a: "Las citaciones, denuncias, atestados, resoluciones judiciales y cualquier documento relacionado con el asunto. Cuanta más información tengamos, mejor podremos valorar la estrategia de defensa.",
      },
    ],
  },
  "abogado-laboral-en-tenerife": {
    msg: `${HOLA} Quería consultar un asunto laboral (despido, salarios, acoso o incapacidad). Les cuento:`,
    cta: "Consultar mi caso laboral por WhatsApp",
    faq: [
      {
        q: "Me han despedido, ¿debo firmar la carta de despido?",
        a: "Firmar la recepción no significa estar de acuerdo, pero conviene revisar la carta y los plazos para impugnar cuanto antes. Revisamos las causas alegadas, la documentación y las opciones de impugnación.",
      },
      {
        q: "¿Qué documentos necesitan para estudiar mi caso?",
        a: "El contrato de trabajo, las nóminas, la carta de despido o las comunicaciones de la empresa y, si se trata de una incapacidad, la documentación médica y las resoluciones de la mutua o de la Seguridad Social.",
      },
      {
        q: "¿Puedo reclamar salarios u horas extra no pagados?",
        a: "Sí. Estudiamos las cantidades pendientes (salarios, horas extraordinarias, pagas extras, vacaciones, complementos o indemnizaciones) y las vías de reclamación según lo que pueda acreditarse.",
      },
      {
        q: "¿Asesoran también a empresas?",
        a: "Sí. Defendemos los derechos de trabajadores y empresas, y ofrecemos asesoramiento jurídico externo para empresas con cuota mensual.",
      },
    ],
  },
  "abogado-mercantil-en-tenerife": {
    msg: `${HOLA} Necesito asesoramiento mercantil para mi empresa (contratos, impagos o sociedad). Les cuento:`,
    cta: "Consultar mi asunto mercantil por WhatsApp",
    faq: [
      {
        q: "Un cliente no me paga las facturas, ¿qué puedo hacer?",
        a: "Analizamos la deuda, la documentación y la solvencia del deudor para elegir la estrategia más eficaz: negociación, reconocimiento de deuda o procedimiento monitorio, ordinario o ejecutivo.",
      },
      {
        q: "¿Revisan contratos antes de firmarlos?",
        a: "Sí. Redactamos y revisamos contratos con clientes, proveedores y colaboradores (servicios, distribución, agencia, suministro) para prevenir conflictos y proteger sus intereses.",
      },
      {
        q: "¿Intervienen en conflictos entre socios?",
        a: "Sí: conflictos entre socios, abusos de mayoría o minoría, impugnación de acuerdos sociales y responsabilidad de administradores, protegiendo tanto a la sociedad como a las personas que la integran.",
      },
      {
        q: "¿Tienen asesoramiento continuo para empresas?",
        a: "Sí. Ofrecemos un servicio jurídico externo con cuota mensual adaptado al tamaño y las necesidades de cada empresa.",
      },
    ],
  },
  "accidentes-de-trafico-en-tenerife": {
    msg: `${HOLA} He tenido un accidente de tráfico y quería saber qué opciones tengo frente a la aseguradora. Les cuento:`,
    cta: "Contar mi accidente por WhatsApp",
    tu: true,
    faq: [
      {
        q: "La aseguradora me ha hecho una oferta, ¿la acepto?",
        a: "Antes de aceptar cualquier oferta, consúltanos. Estudiamos tus lesiones, secuelas y perjuicios con peritos médicos y valoradores del daño para comprobar si la indemnización es justa.",
      },
      {
        q: "¿Qué puedo reclamar tras un accidente?",
        a: "Según el caso: lesiones temporales (bajas y rehabilitación), secuelas físicas y psicológicas, incapacidades permanentes, perjuicios económicos y, en el caso más grave, el fallecimiento de un familiar.",
      },
      {
        q: "¿Atienden a peatones y pasajeros?",
        a: "Sí. Intervenimos en atropellos, colisiones y accidentes como conductor, pasajero o peatón.",
      },
      {
        q: "¿Qué documentos debo guardar?",
        a: "El parte amistoso o atestado, los informes médicos y de urgencias, las bajas, las facturas de gastos y las comunicaciones de la aseguradora.",
      },
    ],
  },
  "accidentes-laborales-en-tenerife": {
    msg: `${HOLA} He sufrido un accidente laboral y quería saber qué opciones tengo. Les cuento:`,
    cta: "Contar mi accidente laboral por WhatsApp",
    tu: true,
    faq: [
      {
        q: "He tenido un accidente en el trabajo, ¿qué hago primero?",
        a: "No firmes nada sin revisarlo, revisa cualquier oferta antes de aceptarla y no afrontes el proceso solo. Estudiamos tu caso y te explicamos las opciones disponibles.",
      },
      {
        q: "¿Frente a quién se reclama?",
        a: "Depende del caso: frente a empresas, mutuas y aseguradoras cuando existe responsabilidad y procede una reclamación, por la vía civil o, en los casos graves, también por la vía penal.",
      },
      {
        q: "¿El perito tiene coste para mí?",
        a: "No. El perito no tiene coste para el cliente.",
      },
      {
        q: "¿En qué casos actúan?",
        a: "Accidentes en obra, con maquinaria y caídas, enfermedades laborales y accidentes con lesiones graves o fallecimiento.",
      },
    ],
  },
}

/** Mensaje de WhatsApp según la página en la que está el visitante. */
export function messageFor(pathname: string, title?: string): string {
  const slug = pathname.replace(/^\/|\/$/g, "").split("/")[0]
  if (AREAS[slug]) return AREAS[slug].msg
  if (slug === "empresas") return `${HOLA} Me interesa el asesoramiento jurídico para empresas con cuota mensual. Mi empresa es:`
  if (title) return `${HOLA} He leído el artículo «${title}» y quería consultar mi caso.`
  return `${HOLA} Quería solicitar una cita para consultar mi caso.`
}
