# Henris Gallery — Web Oficial (henrisgallery.com)

> **Continuidad entre IA (obligatorio):** seguir `docs/PROTOCOLO-IA.md`. Carpeta oficial: `C:\Users\fcapello\work\proyectos\Henris`. Rama de trabajo: `main`. Estado de traspaso: bloque «Continuidad» de `ESTADO.md` (leerlo al empezar, reescribirlo al terminar).

## Identidad y Reglas de Diseño
- **Es una tienda (e-commerce) de cuadros y enmarcado**, no una galería de arte. Local en Juncal 774, Retiro, con envíos a todo el país.
- Paleta «Lino», elegida por Facundo: tinta `#25211d`, madera `#75563b` (acento y botones), papel `#f6f4f0` (fondo), niebla `#ece8e1`, línea `#ddd6cb`, arena `#e6dccd`, gris `#5a5750`. Sin verde.
- Tipografía: solo `Archivo` (`public/fonts/archivo.woff2`). Prohibida la serif fina (`Cormorant Garamond`) y la monoespaciada.
- Botones y selectores en estilo «Taller», elegido por Facundo: teclas con canto que se hunden al apretarlas, esquinas de 10px (`.btn`, `.chip` en `store.css`; selectores en `src/components/Keys.tsx`). Movimientos de menos de 0,3 s y uno solo protagonista por acción. Excepción: el simulador «Probalo en tu pared» sigue en blanco y negro, recto y fino.
- Fotos y paneles con esquinas de 14px. Nada de carruseles automáticos, pop-ups de descuento, rótulos en mayúsculas ni copy genérico.
- Textos simples y directos, de vendedor a comprador. No inventar productos, precios, reseñas ni descuentos.
- Catálogo, medidas, precios, contacto y preguntas en `src/data/catalog.ts`; tarifas del enmarcado a medida en `src/data/custom.ts`; estilos en `src/styles/store.css`.
- Fotos de los cuadros en `public/images/cuadros/` (`<id>-400` y `<id>-768`), bajadas de henrisgallery.com con OK de Facundo; logo en `public/images/logo-henris.png`. Para sumar un cuadro: las dos fotos y una fila en `src/data/catalog.ts`.
- Los archivos de reels previos (`*.mp4`, `historia-ig/`, `reel-flow/`, `reel-remotion/`) se conservan en la carpeta pero los binarios pesados de video están excluidos de Git en `.gitignore`.

## Comandos
- Desarrollo: `npm run dev`
- Build producción: `npm run build`
- Verificación de tipos: `npm run typecheck`
