/* eslint-disable @typescript-eslint/no-require-imports -- script de Node (CommonJS) */
// Corrige el contraste de texto insuficiente (WCAG AA) con colores de la marca, medido con axe-core.
// Uso: node scripts/contrast-fix.cjs http://localhost:3100   (con el servidor de desarrollo en marcha)
// Recorre las páginas, apunta cada texto que no llega al contraste mínimo y escribe
// src/data/contrast.css con el color de marca más cercano que sí lo cumple.
const { chromium } = require("playwright")
const fs = require("fs")
const path = require("path")

const base = process.argv[2] || "http://localhost:3100"
const PAGES = ["/", "/empresas/", "/nosotros/", "/servicios/", "/contacto/", "/blog/", "/abogado-civil-en-tenerife/",
  "/abogado-penalista-en-tenerife/", "/abogado-laboral-en-tenerife/", "/abogado-mercantil-en-tenerife/",
  "/accidentes-de-trafico-en-tenerife/", "/accidentes-laborales-en-tenerife/", "/pension-viudedad-menos-un-ano-casados/"]
// Colores de marca candidatos, en orden de preferencia (dorado oscuro, azul marino, tinta, blanco).
const BRAND = ["#806515", "#003c64", "#0f1c35", "#ffffff"]

const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }

;(async () => {
  const axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8")
  const b = await chromium.launch()
  const rules = new Map()
  for (const p of PAGES) {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(base + p, { waitUntil: "networkidle" })
    for (const vw of [1440, 390]) {
      await page.setViewportSize({ width: vw, height: 900 })
      await page.evaluate(() => document.getElementById("contrast-fix")?.remove())
      await page.addScriptTag({ content: axe })
      const nodes = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ["color-contrast"] })
        // Cada regla se limita a su bloque de Elementor ([data-e]) para no afectar a otros elementos.
        return r.violations.flatMap((v) =>
          v.nodes.map((n) => {
            let target = n.target.join(" ")
            if (!target.includes("[data-e=")) {
              const el = document.querySelector(target)
              let box = el && el.closest("[data-e]")
              // Si el selector empieza por el propio bloque, se ancla en el bloque que lo contiene.
              if (box && box.parentElement && box.matches(target.split(/[ >]/)[0])) box = box.parentElement.closest("[data-e]") || box
              target = box ? `[data-e="${box.getAttribute("data-e")}"] ${target}` : ""
            }
            return { target, data: n.any[0] && n.any[0].data }
          }),
        )
      })
      for (const { target, data } of nodes) {
        if (!target || !data || !data.bgColor || !data.fgColor) continue
        const need = data.expectedContrastRatio ? parseFloat(data.expectedContrastRatio) : 4.5
        const pick = BRAND.find((c) => ratio(c, data.bgColor) >= need)
        if (pick) rules.set(target, `${target}{color:${pick}!important}`)
      }
    }
    await page.close()
  }
  await b.close()
  const out = path.join(__dirname, "..", "src", "data", "contrast.css")
  fs.writeFileSync(out, `/* Generado por scripts/contrast-fix.cjs: textos con contraste insuficiente en la web original. */\n${[...rules.values()].join("\n").replace(/href\$="([^"]*?)\/?"/g, (_, h) => `href*="${h}"`)}\n`)
  console.log(`${rules.size} reglas de contraste en src/data/contrast.css`)
})()
