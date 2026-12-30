# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-29 · Herramienta: Antigravity
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `f67428e`
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub
- Publicado: preview local activo en `http://127.0.0.1:4173/` (`dist/` listo para GitHub Pages / Cloudflare / dominio `henrisgallery.com`)
- En curso: Codex · main · Henris-Gallery.html autocontenido, separado de React.
- Sin commitear: 15 rutas preexistentes de React, favicon y foto de detalle. Conservar intactas.
- Hecho:
  - Construcción integral y push a GitHub (`facundocapello-blip/henris-gallery`) de la web oficial de **Henris Gallery** en Vite 6 + React 19 + TypeScript bajo el sistema «Papel de Algodón» (`#F6F4F0`, `#ECE8E1`, `#E2DDD5`, `#161614`, `#5A5750`, `#8C6F52`; `border-radius: 0px`, sin `box-shadow`, sin `#FFFFFF` puro).
  - Auditoría completa con `/impeccable` (`critique` dual-agent: `25/40` Acceptable · snapshot en `.impeccable/critique/2026-12-30T02-33-50Z__src-app-tsx.md`) y `/unslop-anything` (`review`: `18/24` Outpatient · visita en `.unslop-anything/visits/2026-12-29-2330-home-and-modal.md`).
- Pruebas reales:
  - `npm run typecheck` (`tsc --noEmit`) y `npm run build`: OK.
  - Sonda DOM en vivo con Playwright (`dom-probe.js`) en `320`, `375`, `640`, `768`, `1280` y `1920 px` + modal y carrito: `0 px` de desborde horizontal, `0` errores JS, todas las imágenes HTTP `200`.
- Errores pendientes / Oportunidades detectadas en auditoría:
  - Migrar modal y carrito a `<dialog>` nativo con `showModal()` (focus-trap real) + sincronizar `?obra=` / `?categoria=` en URL y `cartItems` en `localStorage`.
  - Dividir scroll del modal en desktop con barra sticky de precio + CTA, mostrar deltas `+$` en opciones y renderizar miniatura con el marco elegido en el carrito.
  - Subir contraste de `--accent-oak` en textos chicos (`#8C6F52` -> `#6E553C` para `>= 4.5:1`), llevar botones `"Quitar"`, links de footer y chips rápidos a `>= 44 px`, agregar teclado a `role="slider"` en «Probalo en tu Pared» y sumar `favicon.svg`.
- Próxima tarea: definir alcance de refinamiento (`$impeccable polish` / `/unslop-anything treat`) sobre los puntos detectados y confirmar `GALLERY_WHATSAPP` definitivo en `src/data/artworks.ts`.
