#!/usr/bin/env python3
"""Convierte el volcado de la API REST de WordPress de morinhernandezabogados.es en datos para Next.js.

Uso: python3 -I scripts/wp-import.py <carpeta-volcado> [--images]
  La carpeta contiene posts_*.json, pages.json y categories_*.json (wp-json/wp/v2/...).
  --images descarga las imágenes (destacadas e insertadas) a public/wp-content/uploads/ en WebP.

Genera:
  src/data/posts.json       entradas (sin contenido), ordenadas de la más nueva a la más antigua
  src/data/post-content/<slug>.html  contenido limpio de cada entrada
  src/data/categories.json  categorías con su ruta completa y número de entradas
  src/data/legal/<slug>.html  páginas legales
  src/data/image-sizes.json ancho y alto de cada imagen descargada
"""
import glob
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://morinhernandezabogados.es"
UPLOADS = SITE + "/wp-content/uploads/"

# Etiquetas que se conservan; el resto se desenvuelve (se queda su texto).
KEEP = {"span", "p", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "strong", "b", "em", "i", "a", "img",
        "blockquote", "table", "thead", "tbody", "tr", "th", "td", "br", "hr", "figure", "figcaption", "u", "sup", "sub"}
DROP = {"script", "style", "noscript", "iframe", "svg", "form", "button", "input", "select", "textarea"}
ATTRS = {"a": {"href", "title"}, "img": {"src", "alt", "width", "height"}, "td": {"colspan", "rowspan"}, "th": {"colspan", "rowspan"}}
VOID = {"img", "br", "hr"}


class Clean(HTMLParser):
    def __init__(self, keep_style=False):
        super().__init__(convert_charrefs=True)
        self.out, self.skip, self.images = [], 0, []
        self.keep_style = keep_style

    def handle_starttag(self, tag, attrs):
        if tag in DROP:
            self.skip += 1
            return
        if self.skip or tag not in KEEP:
            return
        if tag == "h1":
            tag = "h2"
        a = dict(attrs)
        kept = []
        for k in sorted(ATTRS.get(tag, ())):
            v = a.get(k)
            if v is None:
                continue
            if tag == "img" and k == "src":
                v = local_src(v)
                self.images.append(v)
            if tag == "a" and k == "href":
                v = local_href(v)
            kept.append(f'{k}="{html.escape(v, quote=True)}"')
        if self.keep_style and a.get("style") and tag in ("ul", "ol", "li", "a", "p", "span", "strong", "h2", "h3", "h4", "table", "td"):
            kept.append(f'style="{html.escape(a["style"], quote=True)}"')
        if a.get("id") and tag in ("h2", "h3", "h4", "p", "ul"):
            kept.append(f'id="{html.escape(a["id"], quote=True)}"')
        if tag == "img" and not a.get("src"):
            return
        if tag == "a" and a.get("href", "").startswith(("http://", "https://")) and not a["href"].startswith(SITE):
            kept += ['target="_blank"', 'rel="noopener"']
        if tag == "img":
            kept.append('loading="lazy" decoding="async"')
        self.out.append(f"<{tag}{' ' if kept else ''}{' '.join(kept)}>")

    def handle_endtag(self, tag):
        if tag in DROP:
            self.skip = max(0, self.skip - 1)
            return
        if self.skip or tag not in KEEP or tag in VOID:
            return
        self.out.append(f"</{'h2' if tag == 'h1' else tag}>")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(html.escape(data, quote=False))


def strip_size(path):
    """foto-1024x576.jpg → foto.jpg (se descarga el original y se reduce aquí)."""
    return re.sub(r"-\d{2,4}x\d{2,4}(?=\.\w+$)", "", path)


def local_src(src):
    src = src.split("?")[0]
    if src.startswith(UPLOADS):
        rel = strip_size(src[len(SITE):])
        return re.sub(r"\.(jpe?g|png|gif)$", ".webp", rel, flags=re.I)
    return src


def local_href(href):
    if href.startswith(SITE):
        href = href[len(SITE):] or "/"
    if href.startswith("/wp-content/uploads/"):
        return SITE + href  # PDF y adjuntos: se enlazan en la web original
    return href


def clean(raw, keep_style=False):
    c = Clean(keep_style)
    c.feed(raw)
    out = "".join(c.out)
    out = re.sub(r"<(p|li|h[2-6]|strong|em|b|i|span)>\s*</\1>", "", out)
    out = re.sub(r"<span>(.*?)</span>", r"\1", out)
    out = re.sub(r"(\s*<br>\s*){3,}", "<br><br>", out)
    out = re.sub(r"\n{2,}", "\n", out).strip()
    return out, c.images


def text(raw):
    return html.unescape(" ".join(re.sub(r"<[^>]+>", " ", raw).split()))


def main():
    src = sys.argv[1]
    want_images = "--images" in sys.argv
    posts_raw = [p for f in sorted(glob.glob(os.path.join(src, "posts_*.json"))) for p in json.load(open(f))]
    cats_raw = [c for f in sorted(glob.glob(os.path.join(src, "categories_*.json"))) for c in json.load(open(f))]
    pages_raw = json.load(open(os.path.join(src, "pages.json")))

    by_id = {c["id"]: c for c in cats_raw}

    def cat_path(c):
        parts = [c["slug"]]
        while c["parent"]:
            c = by_id[c["parent"]]
            parts.insert(0, c["slug"])
        return "/".join(parts)

    data = os.path.join(ROOT, "src", "data")
    os.makedirs(os.path.join(data, "post-content"), exist_ok=True)
    os.makedirs(os.path.join(data, "legal"), exist_ok=True)
    images = set()
    posts = []
    for p in posts_raw:
        body, imgs = clean(p["content"]["rendered"])
        images.update(imgs)
        y = p.get("yoast_head_json") or {}
        og = (y.get("og_image") or [{}])[0]
        img = local_src(og["url"]) if og.get("url", "").startswith(UPLOADS) else None
        if img:
            images.add(img)
        with open(os.path.join(data, "post-content", p["slug"] + ".html"), "w") as fh:
            fh.write(body)
        posts.append({
            "slug": p["slug"],
            "title": text(p["title"]["rendered"]),
            "date": p["date"],
            "modified": p["modified"],
            "excerpt": text(p["excerpt"]["rendered"]).replace(" [&hellip;]", "…").replace("[…]", "…")[:300],
            "description": y.get("description") or text(p["excerpt"]["rendered"])[:160],
            "seoTitle": y.get("title") or text(p["title"]["rendered"]),
            "categories": [cat_path(by_id[c]) for c in p["categories"] if c in by_id],
            "image": img,
        })
    posts.sort(key=lambda x: x["date"], reverse=True)

    # Enlaces internos rotos en la web original (404): se quitan; las redirecciones conocidas se corrigen.
    valid = {"/", "/blog/", "/contacto/", "/empresas/", "/nosotros/", "/servicios/", "/aviso-legal/",
             "/politica-de-privacidad/", "/politica-de-cookies/"} | {f"/{p['slug']}/" for p in posts} \
        | {f"/{x}-en-tenerife/" for x in ("abogado-civil", "abogado-penalista", "abogado-laboral", "abogado-mercantil",
                                         "accidentes-de-trafico", "accidentes-laborales")}
    redirects = {"/accidentes-de-trafico/": "/accidentes-de-trafico-en-tenerife/"}
    broken = set()

    def fix(m):
        href, inner = m.group(1), m.group(2)
        path = href.split("#")[0].split("?")[0]
        if not href.startswith("/") or href.startswith(("/wp-content/", "/category/")) or path in valid:
            return m.group(0)
        if path in redirects:
            return m.group(0).replace(f'href="{href}"', f'href="{redirects[path]}"')
        broken.add(path)
        return inner

    for p in posts:
        f = os.path.join(data, "post-content", p["slug"] + ".html")
        body = open(f).read()
        new_body = re.sub(r'<a href="([^"]*)"[^>]*>(.*?)</a>', fix, body, flags=re.S)
        if new_body != body:
            open(f, "w").write(new_body)
    if broken:
        print("enlaces rotos quitados:", ", ".join(sorted(broken)))
    json.dump(posts, open(os.path.join(data, "posts.json"), "w"), ensure_ascii=False, indent=0)

    counts = {}
    for p in posts:
        for c in p["categories"]:
            counts[c] = counts.get(c, 0) + 1
    cats = [{"path": cat_path(c), "name": text(c["name"]), "parent": cat_path(by_id[c["parent"]]) if c["parent"] else None,
             "count": counts.get(cat_path(c), 0), "description": text(c.get("description") or "")} for c in cats_raw]
    cats.sort(key=lambda c: c["path"])
    json.dump(cats, open(os.path.join(data, "categories.json"), "w"), ensure_ascii=False, indent=0)

    for slug in ("aviso-legal", "politica-de-privacidad", "politica-de-cookies"):
        pg = next(p for p in pages_raw if p["slug"] == slug)
        body, imgs = clean(pg["content"]["rendered"])
        images.update(imgs)
        with open(os.path.join(data, "legal", slug + ".html"), "w") as fh:
            fh.write(body)

    print(f"{len(posts)} entradas, {len(cats)} categorías, {len(images)} imágenes")
    if want_images:
        download(sorted(images), data)


def download(images, data, wide=()):
    from PIL import Image  # pip install pillow
    sizes_file = os.path.join(data, "image-sizes.json")
    sizes = json.load(open(sizes_file)) if os.path.exists(sizes_file) else {}
    tmp = os.path.join(ROOT, ".cache-img")
    os.makedirs(tmp, exist_ok=True)
    for i, rel in enumerate(images):
        if not rel.startswith("/wp-content/uploads/"):
            continue
        dest = os.path.join(ROOT, "public", rel.lstrip("/"))
        if os.path.exists(dest) and rel in sizes and (rel not in wide or sizes[rel][0] > 1200):
            continue
        stem = rel[len("/wp-content/uploads/"):-len(".webp")]
        got = None
        for ext in ("jpg", "jpeg", "png", "webp", "gif", "JPG", "PNG"):
            url = UPLOADS + urllib.parse.quote(f"{stem}.{ext}")
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    got = r.read()
                break
            except Exception:
                continue
        if not got:
            print("  falta", rel)
            continue
        raw = os.path.join(tmp, "img")
        open(raw, "wb").write(got)
        im = Image.open(raw)
        im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
        limit = 1920 if rel in wide else 1200
        if im.width > limit:
            im = im.resize((limit, round(im.height * limit / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        im.save(dest, "WEBP", quality=78, method=6)
        sizes[rel] = [im.width, im.height]
        if i % 50 == 0:
            print(f"  {i}/{len(images)}")
    json.dump(sizes, open(sizes_file, "w"), indent=0, sort_keys=True)


if __name__ == "__main__":
    main()
