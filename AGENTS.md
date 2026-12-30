# Henris Gallery — Web Oficial (henrisgallery.com)

> **Continuidad entre IA (obligatorio):** seguir `docs/PROTOCOLO-IA.md`. Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`. Rama de trabajo: `main`. Estado de traspaso: bloque «Continuidad» de `ESTADO.md` (leerlo al empezar, reescribirlo al terminar).

## Identidad y Reglas de Diseño (Anti-Slop)
- Galería de **Fotografía Fine Art y Enmarcado de Oficio a Medida** en Buenos Aires con envíos a todo el país.
- Paleta «Papel de Algodón»: `--bg-primary: #F6F4F0`, `--bg-secondary: #ECE8E1`, `--border-hairline: #E2DDD5`, `--ink-primary: #161614`, `--ink-secondary: #5A5750`, `--accent-oak: #8C6F52`. Prohibido `#FFFFFF` puro.
- Prohibido `border-radius` distinto de `0px`, `box-shadow`, gradientes, glassmorphism, carruseles automáticos, pop-ups de descuento y copy genérico.
- Tipografía: `Cormorant Garamond` (display y títulos), `Inter` (lectura UI 15–16px), `IBM Plex Mono` (fichas técnicas, cotas y precios ARS).
- Datos centralizados en `src/data/artworks.ts` e imágenes en `public/images/` para intercambio directo de catálogo.
- Los archivos de reels previos (`*.mp4`, `historia-ig/`, `reel-flow/`, `reel-remotion/`) se conservan en la carpeta pero los binarios pesados de video están excluidos de Git en `.gitignore`.

## Comandos
- Desarrollo: `npm run dev`
- Build producción: `npm run build`
- Verificación de tipos: `npm run typecheck`
