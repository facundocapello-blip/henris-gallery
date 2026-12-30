/** Catálogo, medidas y precios tomados de henrisgallery.com (diciembre de 2026). */

/** Carpeta de fotos de la tienda actual. Para usar copias propias, cambiar esta ruta y poner LOCAL_PHOTOS en true. */
export const PHOTO_BASE = 'https://henrisgallery.com/wp-content/uploads/';
/** El servidor de la tienda no permite generar imágenes con sus fotos: la descarga del montaje necesita copias propias. */
export const LOCAL_PHOTOS = false;
export const LOGO_SRC = `${PHOTO_BASE}2022/05/henris-gallery-web.png`;

export const WHATSAPP = '5491178901017';
export const EMAIL = 'info@henrisgallery.com';
export const INSTAGRAM = 'https://www.instagram.com/henrisgallery/';
export const ADDRESS = 'Juncal 774, Retiro';
export const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Juncal+774%2C+Buenos+Aires';
export const HOURS = [
  'Lunes a viernes de 12 a 18',
  'Sábados y feriados de 11.30 a 16.30',
];
export const CASH_DISCOUNT = 0.15;
export const INSTALLMENTS = 3;

export const THEMES = [
  'Mar',
  'Ciudades',
  'Animales',
  'Autos',
  'Deportes',
  'Música',
  'Minimalistas',
  'Naturaleza',
] as const;
export type Theme = (typeof THEMES)[number];

/** Bordes de la foto dentro de la imagen de la tienda, medidos sobre 300 px: izquierda, arriba, derecha, abajo. */
export type Box = readonly [number, number, number, number];

export interface Product {
  id: string;
  title: string;
  /** Sin autor: pertenece a la línea Fotografías Deco. */
  author?: string;
  theme: Theme;
  file: string;
  ext: 'jpg' | 'png';
  box: Box;
  bw: boolean;
}

type Row = [id: string, title: string, author: string, theme: Theme, file: string, box: Box, bw?: 1];

const ROWS: Row[] = [
  ['sunrise-in-greece', 'Sunrise in Greece', '', 'Mar', '2020/01/Sunrise-in-Greece-1.jpg', [3, 51, 297, 248]],
  ['diego-maradona-iii', 'Diego Maradona III', '', 'Deportes', '2020/12/5.jpg', [53, 4, 251, 297]],
  ['locked-out', 'Locked Out', 'Marcus Cederberg', 'Minimalistas', '2020/01/locked-out-1.jpg', [53, 3, 254, 298]],
  ['porsche-9ii-iv', 'Porsche 9II IV', '', 'Autos', '2019/12/Porsche-9II-1.jpg', [3, 51, 297, 247]],
  ['sport-park-welcome', 'Sport Park, welcome', 'Alexia Cumin', 'Ciudades', '2019/11/Sport-Park-welcome-1.jpg', [3, 51, 296, 248]],
  ['meaning-of-life', 'Meaning of Life', 'Marcus Cederberg', 'Minimalistas', '2020/01/meaning-1.jpg', [45, 3, 259, 297]],
  ['balloon', 'Balloon', 'Nathan Hervieux', 'Minimalistas', '2019/11/Balloon1.jpg', [2, 50, 298, 248]],
  ['giraffe-manor', 'Giraffe Manor', '', 'Animales', '2020/02/Girrafe-Manor-1.jpg', [40, 4, 262, 296], 1],
  ['king', 'King', '', 'Animales', '2020/02/king-1.jpg', [48, 4, 256, 297], 1],
  ['gustavo-cerati', 'Gustavo Cerati', '', 'Música', '2020/09/VERTI-1.jpg', [55, 4, 248, 297], 1],
  ['yulong-river', 'Yulong River', 'Nicolas Noyes', 'Naturaleza', '2019/12/Yulong-River-1.jpg', [3, 51, 297, 248]],
  ['biking-home', 'Biking Home', 'Marcus Cederberg', 'Minimalistas', '2020/01/Biking-Home-1.jpg', [40, 4, 263, 297]],
  ['polignano-a-mare', 'Polignano a Mare', 'Alessio Trerotoli', 'Mar', '2019/12/Polignano-A-Mare-1.jpg', [2, 49, 296, 247]],
  ['flatiron-building', 'Flatiron Building', '', 'Ciudades', '2020/02/Flatiron-Building-1.jpg', [54, 4, 250, 297]],
  ['the-beatles', 'The Beatles', '', 'Música', '2021/07/The-Beatles_1.jpg', [3, 46, 296, 252], 1],
  ['ali-ii', 'Ali II', '', 'Deportes', '2021/07/A.jpg', [52, 4, 252, 297], 1],
  ['espigas', 'Espigas', 'Vanesa de Posada', 'Naturaleza', '2020/05/espigas-1.jpg', [3, 51, 296, 248]],
  ['silent-lake', 'Silent Lake', '', 'Mar', '2020/02/Silent-Lake-1.jpg', [50, 4, 250, 295], 1],
  ['porsche-9ii-iii', 'Porsche 9II III', '', 'Autos', '2019/12/Porsche-9II-III-1.jpg', [4, 57, 298, 241]],
  ['mister-jirafa', 'Mister Jirafa', 'Nathan Hervieux', 'Animales', '2019/11/Mister-Jirafa1.png', [4, 57, 297, 241]],
  ['coffee-break', 'Coffee Break', 'Marcus Cederberg', 'Minimalistas', '2020/01/coffee-break-1.jpg', [46, 4, 258, 297], 1],
  ['praia-de-lopes-mendes', 'Praia de Lopes Mendes', 'Nicolas Noyes', 'Mar', '2019/12/Praia-De-Lopes-Mendes-1.jpg', [3, 51, 297, 248]],
  ['calle-corrientes', 'Calle Corrientes', 'Francisco Mendes', 'Ciudades', '2019/12/calle-corrientes-1.jpg', [3, 51, 297, 248], 1],
  ['david-bowie', 'David Bowie on Madison Avenue', '', 'Música', '2020/08/David-Bowie_1.jpg', [52, 4, 251, 297], 1],
  ['autumn', 'Autumn', 'Alessio Trerotoli', 'Naturaleza', '2019/12/Autumn-1.jpg', [1, 49, 297, 248]],
  ['cebra', 'Cebra', '', 'Animales', '2020/08/Cebra_1.jpg', [42, 4, 263, 297], 1],
  ['diego-maradona-bn', 'Diego Maradona B&N', '', 'Deportes', '2020/09/Diego-Maradona-II_1.jpg', [33, 4, 271, 297], 1],
  ['chic', 'Chic', '', 'Autos', '2020/08/White-Car_1.jpg', [41, 4, 263, 297]],
  ['luz-en-los-techos-de-roma', 'Luz en los techos de Roma', 'Alessio Trerotoli', 'Ciudades', '2019/12/Luz-En-Los-Techos-De-Roma-1.jpg', [2, 49, 297, 247]],
  ['waves', 'Waves', '', 'Mar', '2020/08/Waves_1.jpg', [3, 51, 296, 247]],
  ['apartments', 'Apartments', 'Marcus Cederberg', 'Minimalistas', '2021/07/Apartments_1.jpg', [51, 4, 250, 297]],
  ['jagger-y-richards', 'Mick Jagger and Keith Richards', '', 'Música', '2021/07/Foto-1-pagina-copie-2.jpg', [3, 48, 296, 248], 1],
  ['bamboo', 'Bamboo', 'Nathan Hervieux', 'Naturaleza', '2019/11/Bamboo1.jpg', [2, 50, 297, 247]],
  ['messi-bn', 'Messi B&N', '', 'Deportes', '2024/05/Foto-1-pagina-copie.png', [3, 49, 299, 249], 1],
  ['little-street', 'Little Street', 'Alexia Cumin', 'Ciudades', '2019/11/Little-Street-1.jpg', [3, 48, 296, 245]],
  ['galopade', 'Galopade', '', 'Animales', '2020/01/galopade4-1.jpg', [3, 63, 297, 238]],
  ['sea-view', 'Sea View', 'Marcus Cederberg', 'Mar', '2020/01/sea-view-1.jpg', [55, 4, 252, 297]],
  ['salinas', 'Salinas', 'Nathan Hervieux', 'Naturaleza', '2020/05/salinas-1.jpg', [3, 51, 299, 249]],
  ['ola-bn', 'Ola B&N', '', 'Mar', '2020/02/ola-byn-1.jpg', [54, 4, 250, 297], 1],
  ['manhattan-bridge', 'Manhattan Bridge', '', 'Ciudades', '2020/01/manhattan-1.jpg', [3, 68, 297, 248], 1],
  ['leaf', 'Leaf', '', 'Naturaleza', '2020/01/leaf-1.jpg', [55, 4, 250, 297], 1],
  ['el-hombre-solo', 'El hombre solo', 'Anabela Gilardone', 'Mar', '2019/12/El-hombre-solo-1.jpg', [3, 51, 297, 248]],
  ['cuero', 'Cuero', 'Nathan Hervieux', 'Minimalistas', '2020/05/cuero-1.jpg', [1, 49, 299, 250]],
  ['fuerza-lunar-viii', 'Fuerza Lunar VIII', 'Corpa', 'Naturaleza', '2023/11/Corpa_Fuerza-Lunar_08_01.jpg', [53, 4, 249, 296]],
];

export const PRODUCTS: Product[] = ROWS.map(([id, title, author, theme, file, box, bw]) => {
  const dot = file.lastIndexOf('.');
  return {
    id,
    title,
    author: author || undefined,
    theme,
    file: file.slice(0, dot),
    ext: file.slice(dot + 1) as Product['ext'],
    box,
    bw: bw === 1,
  };
});

export const findProduct = (id: string | null | undefined) => PRODUCTS.find((p) => p.id === id);
export const isPortrait = ({ box }: Product) => box[3] - box[1] > box[2] - box[0];
export const line = (p: Product) => p.author ?? 'Fotografías Deco';
export const photoSrc = (p: Product, px: 300 | 400 | 768) => `${PHOTO_BASE}${p.file}-${px}x${px}.${p.ext}`;

/* Medidas y precios: iguales para todas las fotos */
export interface Size {
  id: string;
  label: string;
  shortCm: number;
  longCm: number;
  print: number;
  framed: number;
  /** En la tienda, solo 50×70 se vende con paspartú. */
  mat: boolean;
}

const size = (shortCm: number, longCm: number, print: number, framed: number, mat = false): Size => ({
  id: `${shortCm}x${longCm}`,
  label: `${shortCm}×${longCm}`,
  shortCm,
  longCm,
  print,
  framed,
  mat,
});

export const SIZES: Size[] = [
  size(30, 45, 179900, 209900),
  size(40, 50, 209900, 269900),
  size(50, 70, 229900, 329900, true),
  size(60, 90, 299900, 459900),
  size(80, 120, 449900, 665900),
  size(100, 150, 579900, 789900),
  size(110, 170, 799900, 959900),
];
export const DEFAULT_SIZE = SIZES[2];
export const findSize = (id: string | null | undefined) => SIZES.find((s) => s.id === id);

export const FRAMES = [
  { id: 'lamina', label: 'Lámina sola', color: null },
  { id: 'negro', label: 'Marco negro', color: '#141414' },
  { id: 'blanco', label: 'Marco blanco', color: '#fafafa' },
  { id: 'madera', label: 'Marco madera', color: '#a67c52' },
] as const;
export type FrameId = (typeof FRAMES)[number]['id'];
export const findFrame = (id: string | null | undefined) => FRAMES.find((f) => f.id === id);

export const priceOf = (s: Size, frame: FrameId) => (frame === 'lamina' ? s.print : s.framed);
export const FROM_PRICE = SIZES[0].print;

/** Ancho y alto en cm según la orientación de la foto. */
export const dimensions = (p: Product, s: Size) =>
  isPortrait(p) ? { w: s.shortCm, h: s.longCm } : { w: s.longCm, h: s.shortCm };

export const money = (n: number) => `$${Math.round(n).toLocaleString('es-AR')}`;
export const whatsappUrl = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const plain = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const FAQ = [
  {
    q: 'Envíos',
    a: 'A domicilio en CABA y a todo el país por OCA, Brio, Viapack o Cruz del Sur. El costo lo paga quien compra. Los cuadros de más de 60×90 viajan en caja de madera. También podés retirar en Juncal 774.',
  },
  {
    q: 'Papel, marco y vidrio',
    a: 'La lámina es de papel de alto gramaje. Con marco llega con vidrio y lista para colgar.',
  },
  { q: 'Cuánto tarda', a: 'De 3 a 4 días hábiles si hay stock. Si no, unos 20 días hábiles.' },
  {
    q: 'Cambios y devoluciones',
    a: `Si llega dañado, escribinos a ${EMAIL} dentro de los 3 días y te lo cambiamos.`,
  },
  {
    q: 'Medios de pago',
    a: 'Mercado Pago, tarjeta de crédito o débito, y efectivo en el local con 15% de descuento. Con tarjeta tenés 3 cuotas sin interés.',
  },
];
