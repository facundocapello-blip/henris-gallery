# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-29 · Herramienta: Antigravity
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Rama de trabajo: `main` (local, lista para vincular a GitHub cuando Facundo defina remoto)
- Commit base: `8a264ec`
- Publicado: nada (preview local corriendo en `http://127.0.0.1:4173/`, `dist/` listo para deploy estático)
- En curso: nada
- Sin commitear: nada
- Hecho:
  - Construcción integral de la web oficial de **Henris Gallery** (`henrisgallery.com`) en Vite 6 + React 19 + TypeScript bajo el sistema «Papel de Algodón» (`#F6F4F0`, `#ECE8E1`, `#E2DDD5`, `#161614`, `#5A5750`, `#8C6F52`; `border-radius: 0px`, sin `box-shadow`, sin `#FFFFFF` puro, tipografía `Cormorant Garamond` + `Inter` + `IBM Plex Mono`).
  - Integración de las imágenes Gemini entregadas por Facundo en `public/images/` (`costa-01-02-ambiente.jpg`, `niebla-austral-01-ambiente.jpg`, `hormigon-01-03-ambiente.jpg`, `detalle-esquina-roble.jpg`), más 4 fotografías editoriales complementarias (`brutalismo-04-ambiente.jpg`, `espiral-02-ambiente.jpg`, `estudio-materia-01-ambiente.jpg`, `detalle-esquina-negro-mate.jpg`) y 9 placas ortográficas (`plate-*.jpg`) para la vista frontal técnica y el probador de pared.
  - Catálogo centralizado en `src/data/artworks.ts` con las 6 series numeradas, filtros funcionales, ficha interactiva con trío obligatorio de vistas (`01. En ambiente`, `02. Detalle de oficio`, `03. Frontal técnica`), configurador en tiempo real, Selector Visual de Proporción en escala matemática sobre sillón/cama/consola, sección Oficio y Materiales, Cotizador Interactivo de Enmarcado a Medida (20–160 cm), módulo «Probalo en tu Pared» 100% en cliente (arrastrable y escalable) y Carrito lateral con checkout vía WhatsApp.
  - Preservación en disco de los archivos previos de reels (`*.mp4`, `historia-ig/`, `reel-flow/`, `reel-remotion/`), excluidos en `.gitignore`.
- Pruebas reales:
  - `npm run typecheck` (`tsc --noEmit`): OK (0 errores).
  - `npm run build`: OK (`dist/` generado en 1.52 s).
  - Auditoría en navegador sobre `http://127.0.0.1:4173/` en escritorio (`1440×900`) y móvil (`375×812`): HTTP 200 en página y todas las imágenes, 0 errores de consola, 0 desbordes horizontales, targets táctiles >= 44 px, filtros de catálogo, trío de vistas del modal, diagrama matemático de proporción, cotizador a medida, carga local + arrastre/escala de foto en «Probalo en tu Pared» y drawer de carrito verificados.
- Errores pendientes: ninguno.
- Próxima tarea: reemplazar `GALLERY_WHATSAPP` en `src/data/artworks.ts` por el número definitivo de ventas/taller si difiere del placeholder, validar precios finales de lista ARS e intercambiar en `public/images/` nuevas tandas de fotos definitivas si se suman series.
