# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Antigravity (cierre de sesión para traspaso a otra IA)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `01c99b3` (activos de propuesta IG, stories, destacadas, reels y primera versión de `Propuesta-Instagram-Henris.html`; pusheado a `origin/main`)
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub · respaldo portátil local `Henris-Gallery.html` (V2, `f7eacf9`) intacto
- Publicado: Web en `Henris-Gallery.html` / `dist/`. Nota: GitHub Actions tiene jobs `queued` en GitHub (`deploy-pages.yml` / `pages-build-deployment`), por lo que `facundocapello-blip.github.io/henris-gallery/` aún devuelve 404; para link inmediato a Mati conviene subir a Cloudflare Pages / Vercel / Netlify.
- En curso: nada
- Sin commitear: nada
- Decisiones de Facundo vigentes:
  - **Para la web pública (`henrisgallery.com`):** se mantiene la estética V2 + Simulador Pro de Pared (`5f99404`).
  - **NUEVA DECISIÓN CRÍTICA para `Propuesta-Instagram-Henris.html` (presentación interna para Mati):** **NO usar el formato Henris** (nada de `Cormorant Garamond` serif, ni `IBM Plex Mono` excesivo, ni `border-radius: 0px`, ni estética «Papel de Algodón» rígida). Como es un deck comercial para mostrarle a Mati y tiene texto estratégico, ese formato resulta feo y pesado de leer. Rehacer `Propuesta-Instagram-Henris.html` como una **presentación ejecutiva moderna, visual, limpia y súper legible** (tipografía sans limpia, jerarquía clara, poco texto de golpe, tarjetas modernas con buen aire, mockup realista de iPhone/Instagram, reproductor limpio de los reels y copiado fácil).
- Activos YA producidos y listos en `propuesta-ig/` (conservar y reutilizar, NO hace falta regenerarlos):
  - **Estrategia fuente:** `docs/estrategia-instagram.md`.
  - **Grilla 6 fotos `4:5` (`1080×1350`):** `propuesta-ig/grilla/01-fijado1-mesa-juncal.jpg` .. `06-fila2-vertical-piso-roble.jpg`.
  - **4 portadas Destacadas `1:1` (`1080×1080`):** `propuesta-ig/destacadas/01-en-tu-pared.jpg` .. `04-como-pedir.jpg`.
  - **8 slides Stories `9:16` (`1080×1920`):** `propuesta-ig/stories/pared-01..04.jpg` y `pedir-01..04.jpg`.
  - **Reels `9:16` (`1080×1920`, H.264 + AAC `-14 LUFS`, locales en disco excluidos de Git por `.gitignore`):** `propuesta-ig/reels/reel-01-simulador-escala.mp4` (`13.6 s`), `propuesta-ig/reels/reel-02-oficio-galeria.mp4` (`12.0 s`), más `reel_henris_editorial_v8_con_musica.mp4` (`8.6 s`), con sus pósters `.jpg` en `propuesta-ig/reels/`.
- Pruebas reales:
  - Reels verificados con `ffprobe` (`1080×1920`, `30 fps`, `h264` + `aac`) y hojas de contacto.
  - Web `npm run typecheck` y `npm run build`: OK.
- Pendiente / Próxima tarea inmediata (para la siguiente IA):
  1. Rediseñar por completo `Propuesta-Instagram-Henris.html` **sin el estilo Henris**: diseño de pitch deck moderno, ultra legible (sans-serif limpia, cards suaves, tabs o pasos visuales cortos, acordeones/popovers para que los captions largos no ensucien la vista principal, mockup realista de celular Instagram y reproductores de los 3 reels).
