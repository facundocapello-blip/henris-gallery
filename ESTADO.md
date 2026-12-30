# ESTADO — HENRIS GALLERY WEB (henrisgallery.com)

## Continuidad (bloque de traspaso — se reescribe en cada sesión, ver `docs/PROTOCOLO-IA.md`)
- Fecha: 2026-12-30 · Herramienta: Codex · cierre de sesión de diseño
- Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`
- Repositorio GitHub: https://github.com/facundocapello-blip/henris-gallery · Rama de trabajo: `main`
- Commit base: `cf30b29`
- Estable / rollback: tag `estable-20261229` (`f67428e`) en GitHub
- Publicado: vistas locales, HTML en http://127.0.0.1:4174/ y React en http://127.0.0.1:4173/ con npm run preview. Sin deploy de dominio.
- En curso: nada
- Cierre de Facundo: trabajo pausado. Henris-Gallery.html (V2, f7eacf9) sigue como base por su facilidad de compra. Ninguna propuesta tipográfica quedó aprobada.
- Facundo rechazó la tipografía de Exposición. En los títulos de obra, como «Costa», se volvió a usar Cormorant Garamond de V2 a gran escala. Evitar repetir ese tratamiento. El comentario no implica una decisión sobre el resto de la composición ni sobre el logotipo.
- El comparador A/B/C y la maqueta Exposición quedan como antecedentes locales. No aplicar cambios a V2 ni publicar. La copia de GitHub sigue en 4dd16c2 y no incluye este cierre.
- Sin commitear: nada
- Hecho: se preservaron los 15 archivos de Antigravity en 300c766. ac01cb1 conserva el vidrio al pasar por pared, calibra al redimensionar, separa medidas especiales y corrige cierre móvil, catálogo y filtro B&N.
- Pruebas: npm run typecheck y npm run build OK. Playwright Chromium y dom-probe a 320/375/640/768/1280/1920 px en claro y oscuro, sin errores de consola ni desborde. Diálogos, historial, persistencia, flechas y foto OK. Costa Float $430.000 hasta el carrito. 199×70 cm se conserva sin compra automática.
- Revisión: Impeccable 25/40 original, 38/40 intermedio de Antigravity en modo degradado. Doble evaluación independiente de Codex 23/40 antes y 29/40 después. Informe local .impeccable/critique/2026-12-30T04-53-38Z__src-app-tsx.md. Unslop 18/24 inicial, 24/24 intermedio y 21/24 al verificar flujos adicionales, .unslop-anything/visits/2026-12-30-0154-home-and-modal-codex.md. Ambos directorios excluidos de Git.
- Pendiente: validar precios y WhatsApp de React (difiere del contacto del sitio comercial), redondeo de transferencia y ubicación de precio en móvil. Sin prueba en equipos físicos ni mensajes enviados. No publicar sin autorización.
- Entrega local independiente: Henris-Gallery.html, 2,2 MB. Abrir con doble clic. Tailwind compilado, JS nativo, 21 imágenes y 3 familias tipográficas incorporadas. Datos y 6 valores base del pedido. Común 2 mm incluido como supuesto. Otras medidas, maderas y vidrios estimados. Envío a convenir. Contacto tomado del botón en https://henrisgallery.com/contacto/. Portada, papel y pared vacía ilustrativos (ImageGen). Prompts y licencias al final del HTML.
- Pruebas de archivo local: Playwright Chromium y WebKit desde file:// a 320, 375, 390, 640, 768, 1024, 1280, 1440 y 1920 px. Sin desbordes de página, peticiones externas ni errores JS. Seis obras y precios, filtros, vistas, proporciones, cálculo, medida especial, foto válida e inválida, arrastre, flechas, escala, carrito al recargar y borradores de WhatsApp. Simulación táctil en Chromium. No probado en dispositivo físico. Los servidores son temporales.
- GitHub: cierre de React en 4dd16c2 con ia-estado OK. HTML y esta nota locales por alcance del permiso de push. Sin modificación de henrisgallery.com.
- Comparación local autónoma: Tipografias-Henris.html (333056a y 7dda933) con V2 de f7eacf9 intacta. A Bricolage Grotesque, B Fraunces italic y C Big Shoulders (Fontsource Variable 6.0.2, WOFF2 y licencias SIL OFL incluidas). La recomendación inicial de A quedó descartada. Vista juntas y ampliación con cambio de familia en vivo. En esta prueba el carrito es temporal y los enlaces externos están deshabilitados. Sin push ni publicación.
- Comprobado con Playwright en Chromium y WebKit desde archivo local: tres portadas y fichas a 320, 360, 390, 1280 y 1440 px sin desborde horizontal. Serie Costa 01–02 (Díptico) en un renglón y $485.000 ARS del HTML. Agregar y quitar en carrito a 390 y 1440 px. Sin celular físico. React y HTML original sin cambios.
- Facundo descartó A, B y C por genéricas. Autorizó una maqueta con nueva composición junto a V2.
- Henris-Exposicion.html autónomo con V2 original incrustada y una maqueta independiente (39e7bd5 y cf30b29). Enlaces internos en cada panel, logo vectorial propuesto, 6 obras con originales del HTML, vista ambiente y ancho exterior calculado. Doble clic. Permite Juntas, Versión 2, Exposición y Celular. Carritos temporales, salidas externas bloqueadas. Sin publicación, push ni cambios en React o V2.
- Verificación local en Chromium y WebKit con Playwright. 6 series, vistas de ambiente, precios base comparados con V2, agregado y retiro en carrito a 375 y 1280, cambio de madera en Costa, teclado y navegación a Colecciones. Pruebas adicionales en 320 y 1920. Maqueta, sin pruebas físicas. Costa usa originales pequeños del HTML de 175 × 259 px, pedir mayor resolución antes de producción.
- Próxima tarea: esperar una nueva indicación de Facundo para retomar. Antes de publicar validar tarifas, fotos, contacto, promesa de dos montajes en el día y variante elegida.
