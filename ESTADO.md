# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Antigravity (Gemini Carbon High)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `01c99b3` (kit integral Instagram + reels + `Propuesta-Instagram-Henris.html` en `01c99b3`; entorno cloud en `d464851`; web V2 + Simulador Pro en `5f99404`)
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub · respaldo portátil local `Henris-Gallery.html` (V2, `f7eacf9`) intacto
- Publicado: https://facundocapello-blip.github.io/henris-gallery/ (GitHub Pages desde rama `gh-pages` + preview local `http://127.0.0.1:4173/`). Sin deploy de dominio propio (`henrisgallery.com`) todavía.
- En curso: nada
- Sin commitear: nada
- Decisiones de Facundo vigentes:
  - Estética y facilidad de compra de V2 conservadas como base (`Cormorant Garamond` + `Inter` + `IBM Plex Mono`, paleta «Papel de Algodón», `border-radius: 0`, sin sombras UI ni `#FFFFFF`). Propuestas tipográficas A/B/C y maqueta Exposición descartadas (no volver a insistir).
  - Apuesta comercial acordada para presentar a Mati (dueño): unificar **Estrategia Integral de Instagram (`@henrisgallery`) + Reels + Meta Ads → WhatsApp** con el **Simulador Pro de Pared** de la nueva web.
- Hecho en `01c99b3` (integrando previamente `origin/main` `a17cc99` con `--ff-only`):
  - **Estrategia versionada en repo (`docs/estrategia-instagram.md`)** y kit completo de activos en `propuesta-ig/`:
    - **Grilla de 6 publicaciones `4:5` (`1080×1350`, `propuesta-ig/grilla/01..06`):** 4 fotografías editoriales nuevas (*Architectural Digest*, paleta mineral cálida: `01-fijado1-mesa-juncal.jpg`, `02-fijado2-muelle-living.jpg`, `03-fijado3-canoa-negro-mate.jpg`, `06-fila2-vertical-piso-roble.jpg`) + 2 piezas reales del catálogo web adaptadas a `4:5` (`04-fila2-macro-encastre-roble.jpg`, `05-fila2-diptico-costero-living.jpg`).
    - **4 portadas de Destacadas `1:1` (`1080×1080`, `propuesta-ig/destacadas/01..04`):** diagramas arquitectónicos en línea fina sobre paleta Papel de Algodón (`En tu pared`, `Acabados`, `La galería`, `Cómo pedir`).
    - **8 slides de Historias Destacadas `9:16` (`1080×1920`, `propuesta-ig/stories/`):** secuencias completas listas para subir de **`En tu pared`** (foto vacía → simulación calibrada con díptico Costa → obra instalada → CTA `PARED`) y **`Cómo pedir`** (diagrama de regla del 60%–75% del sillón → 3 maderas + papel algodón 310 g → proceso en 3 pasos → contacto Juncal 774).
    - **2 Reels nuevos `9:16` (`1080×1920`, 30 fps, H.264 + AAC `-14 LUFS`, en `propuesta-ig/reels/`, excluidos de Git por `*.mp4`):**
      1. `reel-01-simulador-escala.mp4` (`13.6 s`, `5.48 MB`): pared vacía → error del 32% → expansión a escala óptima 68% (`148 cm`) → cambio en vivo Petiribí / Negro Mate / Roble → corte en drop musical al living real → cierre `Comentá PARED · henrisgallery.com`.
      2. `reel-02-oficio-galeria.mp4` (`12.0 s`, `5.64 MB`): macro roble 3 cm → papel algodón 310 g → canoa en caja negro mate → dolly-in con barrido de luz sobre *Muelle al amanecer* → mesa Juncal 774 + cierre `MARCO` / `MEDIDAS`.
    - **Boceto interactivo presentable para Mati (`Propuesta-Instagram-Henris.html`):** simulador del perfil `@henrisgallery` (con toggle *Propuesta Nueva* vs. *Diagnóstico Hoy* y copiado de Bio en 1 clic), grilla interactiva `3×2` con inspector de hook + caption + respuesta automática de DM (`PARED`/`MARCO`/`MEDIDAS`), reproductor de los 3 reels (incluyendo `reel_henris_editorial_v8_con_musica.mp4` de *Ali II*), visor modal de las 8 stories y tarjetas listas de los **3 anuncios de Meta Ads → WhatsApp** + guiones de cierre de ticket alto.
- Hecho previamente en `5f99404` / `7e4b22e`:
  - Web Vite/React unificada con V2 + **Simulador Pro de Pared** (`WallTesterSection.tsx` + `wallExport.ts`) con regla de 2 puntos, exportación JPG con banda técnica a WhatsApp y deploy en GitHub Pages (`gh-pages`).
- Pruebas reales:
  - `ffprobe` sobre ambos reels nuevos: `1080×1920`, `30/1 fps`, `h264` (`bt709`) + `aac` (`-14 LUFS`), duraciones exactas `13.60 s` y `12.00 s`, e inspección visual cuadro por cuadro en hojas de contacto (zonas seguras de IG respetadas).
  - Playwright + Edge headless sobre `Propuesta-Instagram-Henris.html` en `1440×980` (escritorio) y `390×844` (móvil): `0` errores de consola, `23/23` imágenes cargadas (`0` rotas), `3/3` videos cableados con póster, `0 px` de desborde horizontal en escritorio y móvil, `0` elementos con `border-radius != 0px`, `0` fondos `#FFFFFF`, cambio de post en inspector y apertura/cierre de `<dialog>` verificados.
- Pendiente / No probado:
  - Presentar a Mati `Propuesta-Instagram-Henris.html` + `Henris-Gallery.html` (o el link público de Pages), confirmar tarifas finales, Meta Pixel ID y autorización de Facundo antes de hacer `git push origin main`.
  - Nota local: la subcarpeta `henris-gallery/` (clon anidado al abrir el workspace) quedó excluida localmente en `.git/info/exclude`; al abrir directamente `C:\Users\fcapello\work\proyectos\Henris` como workspace se puede borrar sin afectar nada.
- Próxima tarea: recorrer `Propuesta-Instagram-Henris.html` con Mati, elegir con cuál de los reels/anuncios salir primero en pauta y autorizar `git push origin main`.
