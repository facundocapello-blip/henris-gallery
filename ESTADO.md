# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Antigravity (Gemini 4 Neon High)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `d464851` (entorno cloud `.agents/environment.json` en `d464851`, workflow Pages en `7e4b22e`, código/assets en `5f99404`)
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub · respaldo portátil local `Henris-Gallery.html` (V2, `f7eacf9`) intacto
- Publicado: https://facundocapello-blip.github.io/henris-gallery/ (GitHub Pages desde rama `gh-pages` + preview local `http://127.0.0.1:4173/`). Sin deploy de dominio propio (`henrisgallery.com`) todavía.
- En curso: Antigravity — producción de propuesta Instagram (grilla 4:5, destacadas, reels 9:16 y boceto interactivo para Mati) en rama `main`
- Sin commitear: nada
- Decisiones de Facundo vigentes:
  - Estética y facilidad de compra de V2 conservadas como base (`Cormorant Garamond` + `Inter` + `IBM Plex Mono`, paleta «Papel de Algodón», `border-radius: 0`, sin sombras UI). Propuestas tipográficas A/B/C y maqueta Exposición descartadas (no volver a insistir).
  - Apuesta comercial acordada tras charla con Mati (dueño): potenciar el **Simulador Pro de Pared** conectado directo a WhatsApp + web liviana lista para pauta (Meta/Instagram Ads).
- Hecho en `d464851` (rama cloud `antigravity/env-setup`):
  - **Entorno cloud automatizado (`.agents/environment.json`):** instalación no interactiva e idempotente (`npm ci --no-audit --no-fund`) y arranque automático de `Vite Dev Server` (`npm run dev`) al iniciar entornos remotos.
- Hecho en `5f99404`:
  - **Assets y fuentes locales de producción:** extraídos de V2 a `public/images/` (`hero-living-horizontal.webp`, `oficio-papel-310g.webp`, `pared-vacia-consola.webp`) y `public/fonts/` (4 WOFF2 locales con `<link rel="preload">`). Todas las fotos de ambiente y placas convertidas a WebP liviano (`~40–140 KB`) y las placas chicas (`plate-costa-01/02` recortadas limpias desde el hero horizontal, más `materia-01`, `espiral-02`, `brutalismo-04`, `niebla-01`) subidas a `840 px` de lado largo.
  - **Unificación visual V2 → Vite/React + 5 mejoras:** catálogo editorial de máximo 3 columnas (`[2+1]`, `[1+2]`, `[2+1]`), foto horizontal de Costa en card destacada y modal `01. En ambiente`, modal compacto con diagrama de proporción + porcentaje visibles arriba de la barra fija sin scrollear, diferenciales `+$`/`−$` en `<select>` y plazo de taller, aviso de madera diferente en `01. En ambiente`, filtro `Fotografía B&N` mostrando las 6 series, deep-links `?obra=`/`?categoria=` con `popstate` (Atrás real), y barra **Deshacer** en el carrito + datos reales de `henrisgallery.com` (`5491178901017`, `Juncal 774`, `info@henrisgallery.com`).
  - **Simulador Pro de Pared (`WallTesterSection.tsx` + `src/lib/wallExport.ts`):** cambio en vivo de obra, medida, madera (Petiribí, Roble, Negro Mate) y passepartout; **calibración a escala real con regla de 2 puntos sobre la foto** (presets `140 / 160 / 220 cm` o libre); sombra física direccional de caja `3 cm` (`Izq / Cenital / Der`) + ajuste de luz ambiente; y exportación `<canvas>` a **JPG en alta resolución con banda técnica inferior** (`HENRIS GALLERY · Obra · Medida · Madera · Precio`) que comparte directo por Web Share API en celular o descarga + abre WhatsApp prearmado en escritorio.
  - **Preparación para pauta:** build liviano (`dist/index.html` 1,56 kB, CSS 5,82 kB gzip, JS 92 kB gzip) + capa `src/lib/tracking.ts` lista para activar Meta Pixel / `dataLayer`.
- Pruebas reales:
  - Entorno cloud Ubuntu 24.04 (Node `v22.23.5`, npm `12.2.2`): `npm ci --no-audit --no-fund` ejecutado 2 veces seguidas (`0` errores, idempotente), `npm run typecheck` OK, `npm run build` OK (`1.95 s`), y `npm run dev` respondiendo `HTTP 200` en `http://127.0.0.1:5173/`.
  - `npm run typecheck` (`tsc --noEmit`) y `npm run build`: OK (`2.08 s`).
  - Playwright Chromium + `dom-probe.js` en `320`, `375`, `390`, `768`, `1280`, `1440` y `1920 px`: `0` errores de consola, `0` requests fallidos, `0 px` de desborde, `0` targets chicos, `0` fallos de contraste AA, `0` controles sin nombre.
  - Verificados en vivo: focus trap en `<dialog>`, diagrama de proporción visible arriba de checkout (`propBottom: 659 <= checkoutTop: 788`), aviso de madera en `01. En ambiente`, Deshacer en carrito, persistencia en `localStorage`, deep-link `?obra=serie-niebla-austral-01&marco=roble` + `goBack()`, calibración por regla (`~367 cm`), y descarga real de `henris-montaje-serie-costa-01-02.jpg` (`257 KB`, inspeccionado visualmente).
- Pendiente / No probado:
  - Confirmar con Mati: tarifas definitivas, si ofrece descuento por transferencia / cuotas en la web, Meta Pixel ID para pauta y envío real en celular físico (iOS Safari / Android) para validar Web Share API a WhatsApp.
  - Pushear a GitHub (`origin main`) y publicar link preview (Cloudflare Pages / Vercel / GitHub Pages) cuando Facundo autorice.
- Próxima tarea: mostrar el preview a Facundo / Mati (en local `http://127.0.0.1:4173/` o publicando un link preview para probar en celular) y autorizar push a GitHub.
