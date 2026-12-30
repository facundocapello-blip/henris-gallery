# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Claude Code (Opus 5.6)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `8bcf627` (lo de esta sesión está en commits locales, SIN push: falta OK de Facundo)
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub · respaldo portátil local `Henris-Gallery.html` (V2, `f7eacf9`) intacto
- Publicado: nada nuevo.
- En curso: Facundo elige entre Lino (paleta de Antigravity con letra nueva), Cielo y Durazno en `Variantes-Suaves-Henris.html`. La D gris (`Variante-D-Henris.html`) le pareció poco agradable de color; A, B y C (`Variantes-Henris.html`) descartadas.
- Sin commitear: nada
- Decisiones de Facundo vigentes:
  - **La letra serif fina de Antigravity queda descartada en todo** (web e Instagram). Sus colores crema sí pueden volver. Los videos y las fotos sí se usan.
  - **La web tiene que ser e-commerce**, no galería de arte.
  - **Paleta: suave, cálida y relajada**, como una tienda de cuadros; vale la de Antigravity, pero nunca su letra. Letra Archivo, con títulos menos pesados.
  - Sumar a la tienda: marco con miniaturas, opciones en botones, carrito al costado, envíos/papel/cambios en desplegables. La skill `walk-in` no se instala (solo ideas).
  - El verde de la presentación NO gustó; lo demás sí (tipografía Archivo, estructura).
- Activos YA producidos y listos en `propuesta-ig/` (conservar y reutilizar, NO hace falta regenerarlos):
  - **Estrategia fuente:** `docs/estrategia-instagram.md`.
  - **Grilla 6 fotos `4:5` (`1080×1350`):** `propuesta-ig/grilla/01-fijado1-mesa-juncal.jpg` .. `06-fila2-vertical-piso-roble.jpg`.
  - **4 portadas Destacadas `1:1` (`1080×1080`):** `propuesta-ig/destacadas/01-en-tu-pared.jpg` .. `04-como-pedir.jpg`.
  - **8 slides Stories `9:16` (`1080×1920`):** `propuesta-ig/stories/pared-01..04.jpg` y `pedir-01..04.jpg`.
  - **Reels `9:16` (`1080×1920`, H.264 + AAC `-14 LUFS`, locales en disco excluidos de Git por `.gitignore`):** `propuesta-ig/reels/reel-01-simulador-escala.mp4` (`13.6 s`), `propuesta-ig/reels/reel-02-oficio-galeria.mp4` (`12.0 s`), más `reel_henris_editorial_v8_con_musica.mp4` (`8.6 s`), con sus pósters `.jpg` en `propuesta-ig/reels/`.
- Pruebas reales:
  - Reels verificados con `ffprobe` (`1080×1920`, `30 fps`, `h264` + `aac`) y hojas de contacto.
  - Web `npm run typecheck` y `npm run build`: OK.
- Hecho en esta sesión: `Variantes-Suaves-Henris.html` (tres paletas con Instagram, página, producto y carrito, más «Ideas para tu casa»; probada a 1440 y 390 px, todo OK); `Variante-D-Henris.html` (Instagram, página, producto y carrito funcionando como muestra, sin pago); `Variantes-Henris.html` (3 diseños, Instagram y página, con fotos y precios reales de henrisgallery.com); `Propuesta-Instagram-Henris.html` rehecha por solapas (todavía en verde); historias y portadas nuevas en `propuesta-ig/v2/` (en verde, originales intactos; script `propuesta-ig/render_v2.mjs`); fuente `public/fonts/archivo.woff2`.
- Pruebas de esta sesión (Edge, 1440 y 390 px): variantes sin desborde ni imágenes rotas; presentación con copiado y 3 reels funcionando. La app React (`src/`) no se tocó: sin typecheck ni build.
- Variante D probada en Edge a 1440 y 390 px: portada, búsqueda, filtros, precios, ficha, desplegables y carrito OK; sin desborde ni imágenes rotas.
- Pendiente / Próxima tarea inmediata:
  1. Con la paleta elegida: pasar a esos colores `Propuesta-Instagram-Henris.html` y `propuesta-ig/v2/`. En celular, en el teléfono de la presentación se pegan los números del perfil y se corta «Cómo pedir»: corregir.
  2. Rehacer la app React como tienda con esa variante y catálogo real (hoy tiene 6 obras y precios inventados); después typecheck, build y prueba visual.
  3. Las fotos y el logo se cargan desde henrisgallery.com (necesitan internet): pedir OK a Facundo para bajarlas al repo.
  4. Actualizar las reglas de diseño de `AGENTS.md`.
  5. Mati confirma: plazos (la tienda dice 3 a 4 días hábiles con stock y unos 20 sin stock), maderas, papel de algodón, prueba en pared sin cargo.
  6. Mati confirma también los colores de marco (la muestra usa negro, blanco y madera; la tienda dice que puede ser cualquiera). La tienda no vende bastidor ni ofrece elegir papel, por eso no están.
  7. Revisar la rama remota `gh-pages`, que tuvo actividad reciente.
