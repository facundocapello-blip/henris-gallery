# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2027-01-01 · Herramienta: Claude Code (Opus 5.6)
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `b0af615` en `origin/main` (2027-01-01, con OK de Facundo).
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub · respaldo portátil local `Henris-Gallery.html` (V2, `f7eacf9`) intacto
- Publicado: https://facundocapello-blip.github.io/henris-gallery/ (rama `gh-pages`, `e9ac40b`, 2027-01-01) muestra la **tienda en Lino con la portada de cuatro ambientes y el simulador 3D**. Versión anterior: `52b1e3a`.
- Cómo publicar: `npm run build` y subir a `gh-pages` solo lo que usa la tienda (`index.html`, `favicon.svg`, `assets/`, `fonts/archivo.woff2`, `images/cuadros/`, `images/marcos/`, logo, `ambiente-*.webp`, `mesa-marcos.webp`, `pared-*.webp`) más `.nojekyll`; `dist/` trae además imágenes viejas sin uso.
- Portada nueva: unida a `main` y publicada el 2027-01-01 con OK de Facundo.
  - Pared a pantalla completa (`Hero.tsx`): se elige foto, marco, medida y luz (mañana a noche) y se agrega al carrito. El cuadro va a escala; solo se ofrecen las medidas que entran en la pared.
  - Encabezado transparente sobre la pared, con menú y búsqueda desplegables en celular; temas en letra grande; grilla con cuadros de ancho doble; el cuadro viaja de la lista a la ficha (`src/lib/travel.ts`).
  - Pruebas en la página pública: 60 controles OK (uso, teclado y menú en 1440 y 390 px; encuadre de 320 a 2560 px), 99 archivos responden 200, consola limpia. El menú que a veces no llegaba a «El local»: el recorrido animado cargaba el simulador 3D al pasar y llegaba tarde o corrido; ahora salta directo (`App.tsx`). Con varias pruebas a la vez la portada se traba al cargar; en una PC lenta la ficha puede tardar en abrir. Sin probar en un teléfono real.
  - Video para Instagram sacado de la portada: `propuesta-ig/reels/reel-04-luz-portada.mp4` (1080×1920, 9 s, sin audio; fuera de Git). Sin publicar en Instagram.
  - Prompts para otras IA y mensaje para Mati: `docs/prompts-otras-ia.md`. Datos de producto: `PRODUCT.md`.
- **Mejoras con lo que devolvieron otras IA, publicadas el 2027-01-01 con OK de Facundo.** En la página pública: 102 archivos responden 200, consola limpia, compra desde la portada, menú y los cuatro ambientes OK en 1440 y 390 px. Sin probar en un teléfono real.
  - Codex marcó 6 errores en la portada; los 6 se reprodujeron en el navegador y están corregidos: la medida elegida cambiaba sola (y el precio) al achicar la ventana, el teclado salía del menú del celular, la portada se reiniciaba al volver de una ficha, el título pisaba el cuadro a 820 px, el encabezado tapaba «Probalo en tu pared» y el logo no cerraba el menú.
  - Portada con cuatro ambientes (recibidor, living, dormitorio, comedor): `public/images/pared-*.webp`, hechos con ChatGPT. El ancho en cm de cada pared es una estimación por el tamaño del mueble. Junto al precio se lee el marco y la medida elegidos.
  - Crítica de ChatGPT: temas con fotos grandes y letra chica, y lista con cuadros más grandes y menos aire, **publicados el 2027-01-01 con OK de Facundo**. Probado en 1440 y 390 px (los 8 temas, agregar, ficha) y de 320 a 1920 px sin desborde. Sin decidir: título de portada más chico. Falta pedirle a Mati fotos reales del taller.
- **Marcos reales e igualado de luz, publicados el 2027-01-01 con OK de Facundo.**
  - Los marcos salen de una foto de roble hecha con ChatGPT (`herramientas/roble.jpg`): `python herramientas/marcos.py herramientas/roble.jpg` arma `public/images/marcos/` (tabla para el 3D, marco con ingletes para `border-image`). Es una madera genérica: falta que Mati confirme o mande fotos de sus varillas.
  - Simulador: «Igualar con la luz de mi foto» (`setTone` en `wall3d.ts`) mide color, brillo y negros de la foto y los aplica al cuadro; prendido de entrada, se puede apagar, entra en la descarga y nada sale del dispositivo. Sin 3D no está disponible. Probado con dos salas simuladas (fría y de noche), no con una foto de celular.
  - Revisión unslop: detector en 0; WhatsApp flotante a la izquierda y oculto en el simulador, para no tapar «Agregar al carrito».
- **Botones y animaciones «Taller» (2027-01-01): aplicados en toda la tienda, en `main` local, SIN publicar.** Facundo eligió el 2 de la muestra `Botones-Henris.html`.
  - Lista con los pasos separados (cómo lo querés, color del marco, medida dibujada a proporción), botones como teclas, marco que se arma, precio que rueda, foto que vuela al carrito (`src/lib/fly.ts`) y carrito que entra y sale del costado. El simulador quedó igual.
  - Probado en la versión compilada: 320 a 1920 px sin desborde ni textos cortados, compra, temas, teclado, movimiento reducido, simulador y descarga. Con CPU de celular lento, cambiar lámina/marco pausa 83 ms (la publicada, 50). Sin probar en un teléfono real.
- Falta que Facundo y Mati miren la tienda publicada.
- Sin commitear: `prueba-simulador/` (es del chat del simulador 3D, no tocar)
- Decisiones de Facundo vigentes:
  - **La letra serif fina de Antigravity queda descartada en todo** (web e Instagram). Sus colores crema sí pueden volver. Los videos y las fotos sí se usan.
  - **La web tiene que ser e-commerce**, no galería de arte.
  - **Paleta: suave, cálida y relajada**, como una tienda de cuadros; vale la de Antigravity, pero nunca su letra. Letra Archivo, con títulos menos pesados.
  - Sumar a la tienda: marco con miniaturas, opciones en botones, carrito al costado, envíos/papel/cambios en desplegables. La skill `walk-in` no se instala (solo ideas).
  - **Simulador «Probalo en tu pared»: blanco y negro, esquinas rectas y líneas finas.** Es una excepción a Lino elegida por Facundo, solo para esa sección; no pasarla a Lino. El resto de la tienda sigue igual.
  - Librería `three` 0.188 (y `@types/three`) aprobada para el 3D; se baja recién al acercarse al simulador.
  - El verde de la presentación NO gustó; lo demás sí (tipografía Archivo, estructura).
- Activos YA producidos y listos en `propuesta-ig/` (conservar y reutilizar, NO hace falta regenerarlos):
  - **Estrategia fuente:** `docs/estrategia-instagram.md`.
  - **Grilla 6 fotos `4:5` (`1080×1350`):** `propuesta-ig/grilla/01-fijado1-mesa-juncal.jpg` .. `06-fila2-vertical-piso-roble.jpg`.
  - **4 portadas Destacadas `1:1` (`1080×1080`):** `propuesta-ig/destacadas/01-en-tu-pared.jpg` .. `04-como-pedir.jpg`.
  - **8 slides Stories `9:16` (`1080×1920`):** `propuesta-ig/stories/pared-01..04.jpg` y `pedir-01..04.jpg`.
  - **Reels `9:16` (`1080×1920`, H.264 + AAC `-14 LUFS`, locales en disco excluidos de Git por `.gitignore`):** `propuesta-ig/reels/reel-01-simulador-escala.mp4` (`13.6 s`), `propuesta-ig/reels/reel-02-oficio-galeria.mp4` (`12.0 s`), más `reel_henris_editorial_v8_con_musica.mp4` (`8.6 s`), con sus pósters `.jpg` en `propuesta-ig/reels/`.
- Hecho en esta sesión:
  - **Tienda nueva en `src/`** (reemplaza los componentes de Antigravity): portada con cuadros en la pared, 8 temas, 44 cuadros reales, buscador, filtros, medidas y marcos con precio, ficha con dibujo a escala, carrito al costado y pedido por WhatsApp, simulador de pared, enmarcado a medida, local y preguntas.
  - Presentación `Propuesta-Instagram-Henris.html` e historias `propuesta-ig/v2/` en Lino (originales intactos; script `propuesta-ig/render_v2.mjs`).
  - Muestras descartadas o de referencia: `Variantes-Henris.html`, `Variante-D-Henris.html`, `Variantes-Suaves-Henris.html`.
- Pruebas reales (Edge, 1440 y 390 px): 39 controles OK en cada tamaño (portada, precios, filtros, búsqueda, ficha, atrás/adelante, recarga, carrito, mensaje de WhatsApp, simulador con foto y escala, enmarcado), sin errores de consola ni desborde. `npm run build` OK. Las 44 fotos cargan desde el proyecto, sin pedidos a otros sitios y sin bordes blancos; «Descargar imagen» del simulador probada con la pared de ejemplo y con una foto subida. Versión final: portada visible en 0,9 a 1,9 s en esta PC. Presentación: copiado y 3 reels OK. Página publicada (2026-12-31): los mismos 39 controles OK en cada tamaño, 98 archivos responden 200, consola limpia. No se probó en un teléfono real.
- Límites conocidos:
  - Las muestras HTML (`Variantes-*.html`, `Variante-D-Henris.html`) todavía cargan las fotos desde henrisgallery.com. La tienda no: usa copias propias.
  - No hay cobro en línea: el pedido se cierra por WhatsApp.
- Pendiente / Próxima tarea inmediata:
  1. Probar la página publicada en un teléfono real y mostrársela a Mati.
  2. Mati confirma: tarifas del enmarcado a medida (vienen del cotizador anterior, nadie las validó; la página las muestra como estimadas), maderas y colores de marco, papel de algodón de 310 g (lo dicen las historias), prueba en pared sin cargo, plazos y presupuesto de anuncios.
  3. Probar el simulador 3D publicado en un teléfono real (código en `src/lib/wall3d.ts`, `src/lib/wood.ts` y `WallTester.tsx`). Pruebas: 22 controles OK en 1440 y 390 px, también en la página pública, abre en WebKit, el resto de la tienda idéntico al publicado. Una vez no cargó el 3D a 1920 px y no se repitió en 6 intentos.
  4. Sumar más productos: la tienda real tiene 830.
