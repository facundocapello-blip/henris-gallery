# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Codex sobre trabajo de Antigravity
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `f7eacf9`
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub
- Publicado: vistas locales, HTML en http://127.0.0.1:4174/ y React en http://127.0.0.1:4173/ con npm run preview. Sin deploy de dominio.
- En curso: Codex · comparación tipográfica aislada de la versión 2 en main. Ajustar corte de título en móvil.
- Sin commitear: nada
- Hecho: se preservaron los 15 archivos de Antigravity en 300c766. ac01cb1 conserva el vidrio al pasar por pared, calibra al redimensionar, separa medidas especiales y corrige cierre móvil, catálogo y filtro B&N.
- Pruebas: npm run typecheck y npm run build OK. Playwright Chromium y dom-probe a 320/375/640/768/1280/1920 px en claro y oscuro, sin errores de consola ni desborde. Diálogos, historial, persistencia, flechas y foto OK. Costa Float $430.000 hasta el carrito. 199×70 cm se conserva sin compra automática.
- Revisión: Impeccable 25/40 original, 38/40 intermedio de Antigravity en modo degradado. Doble evaluación independiente de Codex 23/40 antes y 29/40 después. Informe local .impeccable/critique/2026-12-30T04-53-38Z__src-app-tsx.md. Unslop 18/24 inicial, 24/24 intermedio y 21/24 al verificar flujos adicionales, .unslop-anything/visits/2026-12-30-0154-home-and-modal-codex.md. Ambos directorios excluidos de Git.
- Pendiente: validar precios y WhatsApp de React (difiere del contacto del sitio comercial), redondeo de transferencia y ubicación de precio en móvil. Sin prueba en equipos físicos ni mensajes enviados. No publicar sin autorización.
- Entrega local independiente: Henris-Gallery.html, 2,2 MB. Abrir con doble clic. Tailwind compilado, JS nativo, 21 imágenes y 3 familias tipográficas incorporadas. Datos y 6 valores base del pedido. Común 2 mm incluido como supuesto. Otras medidas, maderas y vidrios estimados. Envío a convenir. Contacto tomado del botón en https://henrisgallery.com/contacto/. Portada, papel y pared vacía ilustrativos (ImageGen). Prompts y licencias al final del HTML.
- Pruebas de archivo local: Playwright Chromium y WebKit desde file:// a 320, 375, 390, 640, 768, 1024, 1280, 1440 y 1920 px. Sin desbordes de página, peticiones externas ni errores JS. Seis obras y precios, filtros, vistas, proporciones, cálculo, medida especial, foto válida e inválida, arrastre, flechas, escala, carrito al recargar y borradores de WhatsApp. Simulación táctil en Chromium. No probado en dispositivo físico. Los servidores son temporales.
- GitHub: cierre de React en 4dd16c2 con ia-estado OK. HTML y esta nota locales por alcance del permiso de push. Sin modificación de henrisgallery.com.
- Facundo eligió la versión 2 (HTML) por la facilidad de compra. Pendiente elegir tipografía.
- Próxima tarea: esperar elección de Facundo entre A, B y C. Antes de publicar validar tarifas, fotos, contacto, promesa de dos montajes en el día y variante elegida.
