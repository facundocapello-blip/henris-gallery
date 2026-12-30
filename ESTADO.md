# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Codex sobre trabajo de Antigravity
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `ac01cb1`
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub
- Publicado: solo vista local de React en http://127.0.0.1:4173/ con npm run preview. Sin deploy de dominio.
- En curso: nada
- Sin commitear: nada
- Hecho: se preservaron los 15 archivos de Antigravity en 300c766. ac01cb1 conserva el vidrio al pasar por pared, calibra al redimensionar, separa medidas especiales y corrige cierre móvil, catálogo y filtro B&N.
- Pruebas: npm run typecheck y npm run build OK. Playwright Chromium y dom-probe a 320/375/640/768/1280/1920 px en claro y oscuro, sin errores de consola ni desborde. Diálogos, historial, persistencia, flechas y foto OK. Costa Float $430.000 hasta el carrito. 199×70 cm se conserva sin compra automática.
- Revisión: Impeccable 25/40 original, 38/40 intermedio de Antigravity en modo degradado. Doble evaluación independiente de Codex 23/40 antes y 29/40 después. Informe local .impeccable/critique/2026-12-30T04-53-38Z__src-app-tsx.md. Unslop 18/24 inicial, 24/24 intermedio y 21/24 al verificar flujos adicionales, .unslop-anything/visits/2026-12-30-0154-home-and-modal-codex.md. Ambos directorios excluidos de Git.
- Pendiente: validar precios y WhatsApp de React (difiere del contacto del sitio comercial), redondeo de transferencia y ubicación de precio en móvil. Sin prueba en equipos físicos ni mensajes enviados. No publicar sin autorización.
- Próxima tarea: entregar Henris-Gallery.html independiente, con el catálogo del pedido, sin sustituir la app React.
