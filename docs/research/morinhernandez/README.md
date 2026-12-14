# Morín Hernández Abogados · relanzamiento web

- Web original: https://morinhernandezabogados.es/ (medida el 2026-12-04)
- Web nueva: https://retuertographic.github.io/morinhernandez/

## Carpetas
- `metricas/`: `original.json`, `axe-original.json` y `movil-original.json` (web actual), `publicada.json`, `axe-publicada.json` y `movil-publicada.json` (web publicada, con las novedades). Mediana de 3 pases sobre `/`, `/abogado-penalista-en-tenerife/`, `/blog/` y `/contacto/`.
- `capturas/`: web actual (`actual-*`, hallazgos recuadrados `hall-*`) y web nueva (`nueva-*`, `nov-*`).
- `informe/`: `informe.json` (textos), `informe.html`, PDF y PPTX.

## Regenerar el informe
```bash
K=<ruta de la skill web-relanzamiento-rgd>
cd docs/research/morinhernandez/informe
python3 $K/scripts/build_report.py informe.json
node $K/scripts/export_report.cjs informe.html "Informe-web-MorinHernandez.pdf" png
python3 $K/scripts/build_slides.py informe.json   # → PPTX para Google Slides
```

## Volver a medir la web publicada
```bash
PAGES="/,/abogado-penalista-en-tenerife/,/blog/,/contacto/" node $K/scripts/measure.cjs https://retuertographic.github.io/morinhernandez metricas/publicada 3
```
