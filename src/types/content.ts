export interface Post {
  slug: string
  title: string
  date: string
  modified: string
  excerpt: string
  description: string
  seoTitle: string
  categories: string[]
  image: string | null
}

export interface Category {
  path: string
  name: string
  parent: string | null
  count: number
  description: string
}

export interface Review {
  name: string
  date: string
  text: string
  stars: number
}

export interface Reviews {
  total: number | null
  reviews: Review[]
}

export interface Icon {
  vb: string
  d: string[]
  name: string | null
}

interface Base {
  id: string
  hide?: ("desktop" | "tablet" | "mobile")[]
  cls?: string[]
  anchor?: string
}

export interface ContainerNode extends Base {
  t: "c"
  boxed: boolean
  ch: ENode[]
}

export interface WidgetNode extends Base {
  t: string
  tag?: string
  /** Nivel de título original (para conservar su tamaño si se cambió la etiqueta). */
  look?: string
  text?: string
  title?: string
  html?: string
  desc?: string
  href?: string | null
  src?: string
  alt?: string
  w?: string | null
  h?: string | null
  icon?: Icon | null
  inline?: boolean
  items?: {
    icon?: Icon | null
    text?: string
    href?: string | null
    title?: string
    html?: string
    label?: string
    sub?: { text: string; href: string | null }[] | null
  }[]
  images?: { src: string; alt: string }[]
  to?: string
  prefix?: string
  suffix?: string
  author?: string
  fields?: {
    name: string
    type: string
    label: string
    placeholder: string
    required: boolean
    options: string[] | null
    html: string | null
  }[]
  submit?: string
  count?: number
  q?: string
}

export type ENode = ContainerNode | WidgetNode

export interface ElementorPage {
  slug: string
  title: string
  seoTitle: string | null
  description: string | null
  modified: string
  css: string
  tree: ENode[]
}
