#!/usr/bin/env python3
"""Convierte las páginas Elementor de morinhernandezabogados.es en bloques JSON para Next.js.

Uso: python3 -I scripts/elementor-import.py <volcado-wp> <carpeta-css>
  <volcado-wp>/pages.json   wp-json/wp/v2/pages?per_page=100
  <carpeta-css>/post-<id>.css   CSS de Elementor de cada página (wp-content/uploads/elementor/css/)

Genera src/data/pages/<slug>.json con un árbol de contenedores y widgets y, para cada uno,
los estilos que Elementor le aplica (fondo, dirección, anchos, colores, tamaños) en escritorio,
tableta (≤1024 px) y móvil (≤767 px). El render está en src/components/elementor/.
"""
import html
import json
import os
import re
import sys

from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://morinhernandezabogados.es"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module  # noqa: E402

wp = import_module("wp-import")

# Bloques que están en los datos de WordPress pero no en la web publicada.
REMOVE = {"ee00001a"}
PAGES = ["inicio", "empresas", "nosotros", "servicios", "contacto", "blog", "abogado-civil-en-tenerife",
         "abogado-penalista-en-tenerife", "abogado-laboral-en-tenerife", "abogado-mercantil-en-tenerife",
         "accidentes-de-trafico-en-tenerife", "accidentes-laborales-en-tenerife"]

# Propiedades CSS que se trasladan al render (el resto de Elementor se descarta).
PROPS = {
    "background-color", "background-image", "background-position", "background-size", "background-repeat",
    "--flex-direction", "--width", "--min-height", "--content-width", "--gap", "--row-gap", "--column-gap",
    "--justify-content", "--align-items", "--flex-wrap", "--padding-top", "--padding-bottom", "--padding-left",
    "--padding-right", "--margin-top", "--margin-bottom", "--margin-left", "--margin-right", "--border-radius", "border-radius", "--flex-grow",
    "--align-self", "--text-align", "text-align", "color", "fill", "font-family", "font-size", "font-weight",
    "line-height", "letter-spacing", "text-transform", "font-style", "width", "max-width", "height", "opacity",
    "border-color", "border-width", "border-style", "border-top-style", "border-top-width", "border-top-color",
    "--divider-border-style", "--divider-color", "--divider-border-width", "--icon-size", "--e-icon-list-icon-size",
    "--icon-box-icon-margin", "padding", "margin", "box-shadow", "--overlay-opacity", "object-fit",
    "--e-image-carousel-slides-to-show", "-webkit-text-stroke-color", "border-top-left-radius",
    "--container-widget-width", "--container-widget-flex-grow", "--container-widget-align-self",
    "--background-overlay", "columns", "column-gap", "margin-block-end", "--flex-wrap-mobile", "min-height",
    "--icon-box-icon-margin", "--e-n-accordion-item-title-space-between", "--n-accordion-title-font-size",
    "--n-accordion-title-normal-color", "--n-accordion-icon-normal-color", "--n-accordion-padding",
    "--n-accordion-item-title-space-between", "--n-accordion-title-flex-grow", "--n-accordion-title-justify-content",
    "--n-accordion-border-radius", "--n-accordion-icon-size", "--n-accordion-title-active-color", "--e-icon-list-icon-align", "--icon-vertical-offset",
}
PART_KEYS = [
    ("button-previous", "skip"), ("elementor-message", "skip"), ("button-next", "skip"), ("recaptcha", "skip"),
    ("field-group > label", "label"), ("field-subgroup label", "label"), ("elementor-field-type-html", "skip"),
    ("elementor-field-group .elementor-field", "field"), ("elementor-field-group", "skip"), ("form-fields-wrapper", "skip"),
    ("elementor-divider__text", "title"), ("counter-number", "num"),
    ("elementor-heading-title", "title"), ("icon-box-title", "title"), ("icon-box-description", "desc"),
    ("elementor-button", "btn"), ("icon-list-text", "text"), ("icon-list-icon", "icon"), ("elementor-icon", "icon"),
    ("e-n-accordion-item-title", "acctitle"), ("e-n-accordion-item", "accitem"), ("elementor-divider-separator", "sep"),
    ("elementor-counter-number", "num"), ("elementor-counter-title", "title"), ("elementor-field", "field"),
    ("elementor-image-carousel", "carousel"), ("img", "img"), ("elementor-widget-container", "self"),
    ("elementor-blockquote__content", "text"), ("elementor-blockquote__author", "author"),
    ("elementor-post__title", "title"), ("elementor-post__excerpt", "desc"), ("elementor-social-icon", "icon"),
    ("elementor-post__badge", "skip"), ("elementor-post__", "skip"), ("elementor-posts", "skip"),
    ("elementor-divider__element", "icon"),
]


def parse_css(css):
    """→ {id: {"d"|"t"|"m": {part: {prop: value}}}}"""
    out = {}
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = css.replace("{{VALUE}}", "inherit").replace("{{VALUE}", "inherit")

    def rules(block, bp):
        for sel, decls in re.findall(r"([^{}]+)\{([^{}]*)\}", block):
            sel = ",".join(x for x in sel.split(",") if not any(b in x for b in (":hover", ":focus", "placeholder", "view-stacked", "view-framed", "[open]")))
            if not sel.strip():
                continue
            props = {}
            for d in decls.split(";"):
                if ":" not in d:
                    continue
                k, v = d.split(":", 1)
                k, v = k.strip(), v.strip().replace("!important", "").strip()
                if k in ("max-width", "--container-widget-width") and re.fullmatch(r"(\d+)%", v) and int(v[:-1]) > 100:
                    v = "100%"  # Elementor limita los anchos a su contenedor
                if k in ("max-width", "--container-widget-width") and re.fullmatch(r"\d+(\.\d+)?px", v):
                    v = f"min({v}, 100%)"  # nunca más ancho que la pantalla (desbordes en móvil del original)
                if k == "font-size" and re.fullmatch(r"\d+(\.\d+)?px", v) and float(v[:-2]) < 12:
                    v = "12px"  # legibilidad mínima (en la web original había textos de 10–11 px)
                if k in PROPS and v:
                    props[k] = v
            if not props:
                continue
            for s in sel.split(","):
                m = re.search(r"\.elementor-element-([0-9a-f]{6,8})((?:[^.]|\.(?!elementor-element-))*)$", s.strip())
                if not m:
                    continue
                eid, rest = m.group(1), m.group(2)
                part = "self"
                for key, name in PART_KEYS:
                    if key in rest:
                        part = name
                        break
                if "e-con-inner" in rest:
                    part = "inner"
                if "::before" in rest or "background-overlay" in rest:
                    part = "overlay"
                if rest.strip().startswith("p") or rest.strip().endswith(" p"):
                    part = "p" if part == "self" else part
                out.setdefault(eid, {}).setdefault(bp, {}).setdefault(part, {}).update(props)

    # Separa las media queries de Elementor (≤1024 tableta, ≤767 móvil).
    pos = 0
    for m in re.finditer(r"@media[^{]*\{((?:[^{}]*\{[^{}]*\})*)\s*\}", css):
        rules(css[pos:m.start()], "d")
        q = m.group(0)[: m.group(0).find("{")]
        bp = None
        if "max-width" in q:
            bp = "m" if "767" in q else "t" if "1024" in q else None
        elif "min-width" in q:
            bp = "dt" if "768" in q else "dd" if "1025" in q else None
        if bp:
            rules(m.group(1), bp)
        pos = m.end()
    rules(css[pos:], "d")
    return out


def img_src(img):
    src = img.get("src", "")
    if not src or src.startswith("data:"):
        src = img.get("data-lazy-src") or img.get("data-src") or ""
    return wp.local_src(src)


def svg_icon(el):
    svg = el.find("svg") if el else None
    if not svg:
        return None
    paths = [p.get("d") for p in svg.find_all("path") if p.get("d")]
    if not paths:
        return None
    cls = " ".join(svg.get("class", []))
    name = re.search(r"e-(?:fas|far|fab)-([a-z0-9-]+)", cls)
    return {"vb": svg.get("viewBox", "0 0 512 512"), "d": paths, "name": name.group(1) if name else None}


def href(a):
    if not a or not a.get("href"):
        return None
    return wp.local_href(a["href"])


def txt(el):
    return " ".join(el.get_text(" ").split()) if el else ""


def rich(el):
    if not el:
        return ""
    out, imgs = wp.clean(str(el), keep_style=True)
    return out


CLS = re.compile(r"^elementor-(?:(tablet|mobile)-)?(align|position)-([a-z-]+)$|^elementor-widget__width-(auto|initial)$"
                 r"|^elementor-widget-mobile__width-(auto|initial)$|^elementor-view-(stacked|framed)$")


def hidden(node, el):
    cls = el.get("class", [])
    extra = [c[len("elementor-"):] for c in cls if CLS.match(c)]
    if extra:
        node["cls"] = extra
    if el.get("id"):
        node["anchor"] = el.get("id")
    h = [bp for bp in ("desktop", "tablet", "mobile") if f"elementor-hidden-{bp}" in cls]
    if h:
        node["hide"] = h


FONTS = {"Playfair Display": "var(--font-playfair), Georgia, serif", "Lato": "var(--font-lato), Arial, sans-serif",
         "Roboto": "var(--font-roboto), Arial, sans-serif"}
PART_SEL = {"self": "", "inner": ">.e-inner", "overlay": "::before", "p": " p", "title": " .e-title", "desc": " .e-desc", "btn": " .e-btn",
            "text": " .e-text", "icon": " .e-icon", "acctitle": " .e-acc-title", "accitem": " .e-acc-item",
            "sep": " .e-sep", "num": " .e-num", "field": " .e-field", "img": " img", "author": " .e-author",
            "carousel": " .e-carousel", "label": " .e-label"}


def font(v):
    for name, var in FONTS.items():
        if name in v:
            return var
    return v


def page_css(styles, used):
    """Estilos de Elementor → CSS con selectores [data-e] (escritorio, ≤1024, ≤767)."""
    out = {"d": [], "dt": [], "dd": [], "t": [], "m": []}
    for eid in sorted(used):
        for bp, parts in styles.get(eid, {}).items():
            for part, props in parts.items():
                if part not in PART_SEL:
                    continue
                decl = ";".join(f"{k}:{font(v) if k == 'font-family' else v}" for k, v in sorted(props.items()))
                out[bp].append(f'[data-e="{eid}"]{PART_SEL[part]}{{{decl}}}')
    css = "".join(out["d"])
    if out["dt"]:
        css += "@media(min-width:768px){" + "".join(out["dt"]) + "}"
    if out["dd"]:
        css += "@media(min-width:1025px){" + "".join(out["dd"]) + "}"
    if out["t"]:
        css += "@media(max-width:1024px){" + "".join(out["t"]) + "}"
    if out["m"]:
        css += "@media(max-width:767px){" + "".join(out["m"]) + "}"
    return css


def widget(el, styles):
    wtype = (el.get("data-widget_type") or "").split(".")[0]
    eid = el.get("data-id")
    node = {"t": wtype, "id": eid}
    hidden(node, el)
    if wtype == "heading":
        h = el.find(re.compile(r"^(h[1-6]|p|div|span)$"), class_="elementor-heading-title")
        node.update(tag=h.name if h else "h2", text=txt(h), href=href(h.find("a") if h else None))
    elif wtype == "text-editor":
        node["html"] = rich(el.find(class_="elementor-widget-container") or el)
    elif wtype == "button":
        a = el.find(class_="elementor-button")
        node.update(text=txt(el.find(class_="elementor-button-text")), href=href(a),
                    icon=svg_icon(el.find(class_="elementor-button-icon")))
    elif wtype == "image":
        img = el.find("img")
        a = el.find("a")
        if img:
            node.update(src=img_src(img), alt=img.get("alt", ""), w=img.get("width"),
                        h=img.get("height"), href=href(a))
    elif wtype == "icon-box":
        t = el.find(class_="elementor-icon-box-title")
        node.update(icon=svg_icon(el.find(class_="elementor-icon-box-icon")),
                    tag=t.name if t else "h3", title=txt(t), desc=rich(el.find(class_="elementor-icon-box-description")),
                    href=href(el.find("a")))
        node["desc"] = re.sub(r"^<p>|</p>$", "", node["desc"]) if node["desc"].count("<p>") <= 1 else node["desc"]
    elif wtype == "icon-list":
        items = []
        for li in el.find_all("li", class_="elementor-icon-list-item"):
            items.append({"icon": svg_icon(li.find(class_="elementor-icon-list-icon")),
                          "text": txt(li.find(class_="elementor-icon-list-text")), "href": href(li.find("a"))})
        node["items"] = items
        node["inline"] = "elementor-icon-list--layout-inline" in " ".join(el.get("class", []))
    elif wtype in ("nested-accordion", "accordion"):
        items = []
        for d in el.find_all("details") or []:
            title = d.find(class_="e-n-accordion-item-title-text")
            body = d.find(lambda t: t.name == "div" and t.get("role") == "region") or d
            for s in body.find_all(class_="e-n-accordion-item-title"):
                s.decompose()
            items.append({"title": txt(title), "html": rich(body)})
        if not items:  # acordeón clásico
            for it in el.find_all(class_="elementor-accordion-item"):
                items.append({"title": txt(it.find(class_="elementor-tab-title")),
                              "html": rich(it.find(class_="elementor-tab-content"))})
        node["items"] = items
    elif wtype == "divider":
        node["text"] = txt(el.find(class_="elementor-divider__text"))
        node["icon"] = svg_icon(el.find(class_="elementor-divider__element"))
    elif wtype == "icon":
        node.update(icon=svg_icon(el), href=href(el.find("a")))
    elif wtype == "counter":
        n = el.find(class_="elementor-counter-number")
        node.update(to=n.get("data-to-value") if n else "", prefix=txt(el.find(class_="elementor-counter-number-prefix")),
                    suffix=txt(el.find(class_="elementor-counter-number-suffix")),
                    title=txt(el.find(class_="elementor-counter-title")))
    elif wtype == "form":
        fields = []
        for g in el.find_all(class_="elementor-field-group"):
            inp = g.find(["input", "textarea", "select"])
            if not inp or inp.get("type") in ("hidden",):
                continue
            lab = g.find("label")
            fields.append({"name": inp.get("name", ""), "type": inp.get("type") or inp.name, "label": txt(lab),
                           "placeholder": inp.get("placeholder", ""), "required": inp.has_attr("required"),
                           "options": [txt(o) for o in inp.find_all("option")] if inp.name == "select" else None,
                           "html": rich(lab) if inp.get("type") == "checkbox" else None})
        node.update(fields=fields, submit=txt(el.find(class_="elementor-button-text")) or "Enviar")
    elif wtype == "posts":
        node["count"] = len(el.find_all("article"))
    elif wtype == "image-carousel":
        node["images"] = [{"src": img_src(i), "alt": i.get("alt", "")}
                          for i in el.find_all("img")]
    elif wtype == "blockquote":
        q = el.find(class_="elementor-blockquote__content")
        qh = re.sub(r"^<p>|</p>$", "", rich(q)) if q else ""
        node.update(text=txt(q), html=re.sub(r"\s+([.,;:])", r"\1", qh),
                    author=txt(el.find(class_="elementor-blockquote__author")))
    elif wtype == "google_maps":
        f = el.find("iframe")
        node["q"] = (f.get("title") or f.get("aria-label") or "") if f else ""
        node["src"] = f.get("src") if f else ""
    elif wtype == "social-icons":
        node["items"] = [{"href": a.get("href"), "icon": svg_icon(a),
                          "label": txt(a.find(class_="elementor-screen-only")) or a.get("aria-label", "")}
                         for a in el.find_all("a")]
    elif wtype == "nav-menu":
        menu = el.find("nav", class_="elementor-nav-menu--main") or el.find("nav")
        def items(ul):
            res = []
            for li in ul.find_all("li", recursive=False):
                a = li.find("a")
                sub = li.find("ul")
                res.append({"text": txt(a), "href": href(a), "sub": items(sub) if sub else None})
            return res
        ul = menu.find("ul") if menu else None
        node["items"] = items(ul) if ul else []
    elif wtype == "menu-anchor":
        a = el.find(class_="elementor-menu-anchor")
        node["anchor"] = a.get("id") if a else ""
    return node


def container(el, styles):
    eid = el.get("data-id")
    cls = el.get("class", [])
    node = {"t": "c", "id": eid, "boxed": "e-con-boxed" in cls, "ch": []}
    hidden(node, el)
    inner = el.find(class_="e-con-inner", recursive=False) or el
    for ch in inner.find_all(class_="elementor-element", recursive=False):
        kind = ch.get("data-element_type")
        if kind == "container":
            node["ch"].append(container(ch, styles))
        elif kind == "widget":
            node["ch"].append(widget(ch, styles))
    return node


def fix_headings(tree):
    """Orden de títulos sin saltos (h1 → h2 → h3). Un subtítulo justo bajo el h1 pasa a párrafo;
    los demás saltos bajan al nivel siguiente. El aspecto no cambia (los estilos van por clase)."""
    prev = 0
    first = tree[0]["id"] if tree else None

    def walk(n, top):
        nonlocal prev
        tag = None
        if n["t"] == "heading":
            tag = n.get("tag") or "h2"
        elif n["t"] == "icon-box":
            tag = n.get("tag") or "h3"
        elif n["t"] == "divider" and n.get("text"):
            tag = "h2"
        if tag and re.fullmatch(r"h[1-6]", tag):
            lvl = int(tag[1])
            if lvl > prev + 1 and prev:
                if n["t"] == "heading" and top == first and prev == 1:
                    n["tag"], n["look"] = "p", tag
                    return
                lvl = prev + 1
                if n["t"] in ("heading", "icon-box"):
                    n["tag"], n["look"] = f"h{lvl}", tag
            prev = lvl
        for c in n.get("ch", []):
            walk(c, top)

    for n in tree:
        walk(n, n["id"])


def main():
    src, cssdir = sys.argv[1], sys.argv[2]
    pages = {p["slug"]: p for p in json.load(open(os.path.join(src, "pages.json")))}
    outdir = os.path.join(ROOT, "src", "data", "pages")
    os.makedirs(outdir, exist_ok=True)
    images = set()
    wide = set()
    for slug in PAGES:
        p = pages[slug]
        css_file = os.path.join(cssdir, f"post-{p['id']}.css")
        styles = parse_css(open(css_file).read()) if os.path.exists(css_file) else {}
        # Las imágenes de fondo también se descargan.
        for st in styles.values():
            for bp in st.values():
                for part in bp.values():
                    bg = part.get("background-image", "")
                    m = re.search(r'url\("?([^")]+)"?\)', bg)
                    if m and m.group(1).startswith(wp.UPLOADS):
                        loc = wp.local_src(m.group(1))
                        part["background-image"] = f'url("{loc}")'
                        images.add(loc)
                        wide.add(loc)
        soup = BeautifulSoup(p["content"]["rendered"], "lxml")
        root = soup.find(attrs={"data-elementor-type": True})
        tree = [container(c, styles) for c in root.find_all(class_="elementor-element", recursive=False)
                if c.get("data-element_type") == "container"]

        def walk(n):
            if n.get("src", "").startswith("/wp-content/"):
                images.add(n["src"])
            for im in n.get("images", []):
                if im["src"].startswith("/wp-content/"):
                    images.add(im["src"])
            for k in ("html", "desc"):
                for m in re.findall(r'src="(/wp-content/[^"]+)"', n.get(k) or ""):
                    images.add(m)
            for item in n.get("items", []) or []:
                for m in re.findall(r'src="(/wp-content/[^"]+)"', item.get("html") or ""):
                    images.add(m)
            for c in n.get("ch", []):
                walk(c)
        for n in tree:
            walk(n)
        def prune(nodes):
            return [dict(n, ch=prune(n["ch"])) if n.get("ch") is not None else n for n in nodes if n["id"] not in REMOVE]
        tree = prune(tree)
        fix_headings(tree)
        used = set()

        def ids(n):
            used.add(n["id"])
            for c in n.get("ch", []):
                ids(c)
        for n in tree:
            ids(n)
        y = p.get("yoast_head_json") or {}
        data = {"css": page_css(styles, used), "slug": slug, "title": wp.text(p["title"]["rendered"]), "seoTitle": y.get("title"),
                "description": y.get("description"), "modified": p["modified"], "tree": tree}
        json.dump(data, open(os.path.join(outdir, slug + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
        print(slug, len(json.dumps(data)) // 1024, "KB")
    # Cabecera y pie (plantillas de Elementor del tema), desde el HTML publicado de la portada.
    home = os.path.join(src, "..", "home.html")
    if os.path.exists(home):
        soup = BeautifulSoup(open(home).read(), "lxml")
        for kind, tid in (("header", "4075"), ("footer", "4275")):
            styles = parse_css(open(os.path.join(cssdir, f"post-{tid}.css")).read())
            root = soup.find(attrs={"data-elementor-id": tid})
            tree = [container(c, styles) for c in root.find_all(class_="elementor-element", recursive=False)
                    if c.get("data-element_type") == "container"]
            used = set()

            def ids(n):
                used.add(n["id"])
                if n.get("src", "").startswith("/wp-content/"):
                    images.add(n["src"])
                for c in n.get("ch", []):
                    ids(c)
            for n in tree:
                ids(n)
            json.dump({"css": page_css(styles, used), "tree": tree}, open(os.path.join(outdir, f"_{kind}.json"), "w"),
                      ensure_ascii=False, separators=(",", ":"))
    print(len(images), "imágenes")
    if "--images" in sys.argv:
        wp.download(sorted(images), os.path.join(ROOT, "src", "data"), wide)


if __name__ == "__main__":
    main()
