export type CatalogCategory =
  | 'Todas'
  | 'Dípticos'
  | 'Gran Formato'
  | 'Arquitectura'
  | 'Costa B&N';

export type FrameOptionId = 'petiribi' | 'roble' | 'negro';
export type GlassOptionId = 'float' | 'museo';
export type FurniturePresetId = 'sofa' | 'queen' | 'consola';

export interface SizeVariant {
  id: string;
  label: string;
  /** Cantidad de piezas (1 individual, 2 díptico, 3 tríptico) */
  panels: 1 | 2 | 3;
  /** Ancho de cada hoja en cm */
  panelWidthCm: number;
  /** Alto de cada hoja en cm */
  panelHeightCm: number;
  /** Separación recomendada entre cuadros en cm (0 si es 1 pieza) */
  gapCm: number;
  /** Margen de passepartout en cm */
  passepartoutCm: number;
  /** Precio base en ARS en el marco por defecto de la obra y vidrio Float 2 mm */
  basePriceArs: number;
}

export interface Artwork {
  id: string;
  code: string;
  indexLabel: string;
  title: string;
  seriesNote: string;
  categories: Exclude<CatalogCategory, 'Todas'>[];
  /** Ritmo editorial en grilla de máximo 3 columnas: 'featured' ocupa 2 columnas, 'vertical' ocupa 1 columna */
  editorialLayout: 'featured' | 'vertical';
  badgeLabel: string;
  specLine: string;
  curatorialDescription: string;
  paperSpec: string;
  defaultSizeId: string;
  defaultFrameId: FrameOptionId;
  defaultGlassId: GlassOptionId;
  images: {
    ambiente: string;
    ambienteWidth: number;
    ambienteHeight: number;
    detallePetiribi: string;
    detalleRoble: string;
    detalleNegro: string;
    /** Placas ortográficas de la fotografía para vista frontal técnica y simulador de pared */
    plates: string[];
  };
  sizes: SizeVariant[];
}

export interface FrameOption {
  id: FrameOptionId;
  label: string;
  shortLabel: string;
  profileSpec: string;
  swatchHex: string;
  woodGrainHex: string;
  priceMultiplier: number;
}

export interface GlassOption {
  id: GlassOptionId;
  label: string;
  shortLabel: string;
  spec: string;
  priceDeltaPerM2Ars: number;
}

export interface FurniturePreset {
  id: FurniturePresetId;
  label: string;
  widthCm: number;
  heightCm: number;
}

/** Datos oficiales de Henris Gallery (editables en un solo punto) */
export const GALLERY_WHATSAPP = '5491178901017';
export const GALLERY_INSTAGRAM = 'https://www.instagram.com/henrisgallery/';
export const GALLERY_EMAIL = 'info@henrisgallery.com';
export const GALLERY_ADDRESS = 'Juncal 774, Buenos Aires, Argentina';
export const PRODUCTION_LEAD_TIME = '7 a 10 días hábiles de taller';

export const HERO_MEDIA_SRC = './images/hero-living-horizontal.webp';
export const CRAFT_PAPER_SRC = './images/oficio-papel-310g.webp';
export const WALL_EMPTY_ROOM_SRC = './images/pared-vacia-consola.webp';

export const FRAME_OPTIONS: FrameOption[] = [
  {
    id: 'petiribi',
    label: 'Petiribí Natural Caja 3 cm',
    shortLabel: 'Petiribí Natural',
    profileSpec: 'Frente 1,8 cm · Profundidad caja 3,0 cm · Veta tostada',
    swatchHex: '#7B5B3E',
    woodGrainHex: '#63462D',
    priceMultiplier: 1.0,
  },
  {
    id: 'roble',
    label: 'Roble Natural Caja 3 cm',
    shortLabel: 'Roble Natural',
    profileSpec: 'Frente 1,8 cm · Profundidad caja 3,0 cm · Tono miel mineral',
    swatchHex: '#A98A63',
    woodGrainHex: '#8E714C',
    priceMultiplier: 1.04,
  },
  {
    id: 'negro',
    label: 'Varilla Chata Negro Mate',
    shortLabel: 'Negro Mate',
    profileSpec: 'Madera maciza laqueada a poro cerrado · Frente 1,8 × 3,0 cm',
    swatchHex: '#1D1D1A',
    woodGrainHex: '#11110F',
    priceMultiplier: 0.96,
  },
];

export const GLASS_OPTIONS: GlassOption[] = [
  {
    id: 'float',
    label: 'Vidrio Float 2 mm (incluido)',
    shortLabel: 'Float 2 mm',
    spec: 'Cristal óptico incoloro pulido sin distorsión',
    priceDeltaPerM2Ars: 0,
  },
  {
    id: 'museo',
    label: 'Vidrio Antireflejo Museo',
    shortLabel: 'Antireflejo Museo',
    spec: 'Reflejo residual <1% · Filtro UV 70% para ventanales directos',
    priceDeltaPerM2Ars: 68000,
  },
];

export const FURNITURE_PRESETS: FurniturePreset[] = [
  {
    id: 'sofa',
    label: 'Sillón 3 cuerpos (220 cm)',
    widthCm: 220,
    heightCm: 78,
  },
  {
    id: 'queen',
    label: 'Cama Queen (160 cm)',
    widthCm: 160,
    heightCm: 96,
  },
  {
    id: 'consola',
    label: 'Consola / Recibidor (140 cm)',
    widthCm: 140,
    heightCm: 80,
  },
];

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'Todas',
  'Dípticos',
  'Gran Formato',
  'Arquitectura',
  'Costa B&N',
];

export const ARTWORKS: Artwork[] = [
  {
    id: 'serie-costa-01-02',
    code: 'HG-CS-0102',
    indexLabel: 'Obra 01',
    title: 'Serie Costa 01–02 (Díptico)',
    seriesNote: 'Acantilados del Pacífico Sur · Edición Fine Art B&N',
    categories: ['Dípticos', 'Gran Formato', 'Costa B&N'],
    editorialLayout: 'featured',
    badgeLabel: 'Díptico · 2 Piezas',
    specLine: '2 × 70×100 cm · Marco caja Petiribí 3 cm · Papel algodón 310g',
    curatorialDescription:
      'Par continuo tomado desde el mismo eje costero. El horizonte compartido sostiene paredes principales sobre sillones de 2,00 a 2,60 m con proporción equilibrada.',
    paperSpec: 'Papel 100% algodón 310g · Tintas pigmentadas de archivo',
    defaultSizeId: 'diptico-70x100',
    defaultFrameId: 'petiribi',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/hero-living-horizontal.webp',
      ambienteWidth: 1536,
      ambienteHeight: 1024,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: ['./images/plate-costa-01.webp', './images/plate-costa-02.webp'],
    },
    sizes: [
      {
        id: 'diptico-50x70',
        label: '2 × 50×70 cm',
        panels: 2,
        panelWidthCm: 50,
        panelHeightCm: 70,
        gapCm: 7,
        passepartoutCm: 5,
        basePriceArs: 326000,
      },
      {
        id: 'diptico-60x90',
        label: '2 × 60×90 cm',
        panels: 2,
        panelWidthCm: 60,
        panelHeightCm: 90,
        gapCm: 8,
        passepartoutCm: 6,
        basePriceArs: 408500,
      },
      {
        id: 'diptico-70x100',
        label: '2 × 70×100 cm',
        panels: 2,
        panelWidthCm: 70,
        panelHeightCm: 100,
        gapCm: 8,
        passepartoutCm: 7,
        basePriceArs: 485000,
      },
      {
        id: 'diptico-85x120',
        label: '2 × 85×120 cm',
        panels: 2,
        panelWidthCm: 85,
        panelHeightCm: 120,
        gapCm: 10,
        passepartoutCm: 8,
        basePriceArs: 610000,
      },
    ],
  },
  {
    id: 'serie-brutalismo-04',
    code: 'HG-BR-004',
    indexLabel: 'Obra 02',
    title: 'Serie Brutalismo 04',
    seriesNote: 'Hormigón visto y luz cenital · Buenos Aires',
    categories: ['Arquitectura'],
    editorialLayout: 'vertical',
    badgeLabel: 'Edición Archivo',
    specLine: '70×100 cm · Caja Roble Natural 3 cm · Passepartout 6 cm',
    curatorialDescription:
      'Estudio de encofrado de tablas y sombra rasante de mediodía. La tinta pigmentada mate reproduce la textura mineral del hormigón sin brillo plástico.',
    paperSpec: 'Papel 100% algodón 310g · Tintas pigmentadas minerales',
    defaultSizeId: '70x100',
    defaultFrameId: 'roble',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/brutalismo-04-ambiente.webp',
      ambienteWidth: 864,
      ambienteHeight: 1152,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: ['./images/plate-brutalismo-04.webp'],
    },
    sizes: [
      {
        id: '50x70',
        label: '50×70 cm',
        panels: 1,
        panelWidthCm: 50,
        panelHeightCm: 70,
        gapCm: 0,
        passepartoutCm: 5,
        basePriceArs: 155000,
      },
      {
        id: '60x90',
        label: '60×90 cm',
        panels: 1,
        panelWidthCm: 60,
        panelHeightCm: 90,
        gapCm: 0,
        passepartoutCm: 6,
        basePriceArs: 194000,
      },
      {
        id: '70x100',
        label: '70×100 cm',
        panels: 1,
        panelWidthCm: 70,
        panelHeightCm: 100,
        gapCm: 0,
        passepartoutCm: 6,
        basePriceArs: 230000,
      },
      {
        id: '100x140',
        label: '100×140 cm',
        panels: 1,
        panelWidthCm: 100,
        panelHeightCm: 140,
        gapCm: 0,
        passepartoutCm: 8,
        basePriceArs: 360000,
      },
    ],
  },
  {
    id: 'serie-espiral-02',
    code: 'HG-ES-002',
    indexLabel: 'Obra 03',
    title: 'Serie Espiral 02',
    seriesNote: 'Geometría helicoidal en hormigón armado',
    categories: ['Arquitectura'],
    editorialLayout: 'vertical',
    badgeLabel: 'Arquitectura',
    specLine: '60×90 cm · Caja Roble Natural · Passepartout algodón 6 cm',
    curatorialDescription:
      'Contrapicado arquitectónico donde la curva continua del hormigón equilibra ambientes rectilíneos. Montada con passepartout libre de ácido biselado a 45°.',
    paperSpec: 'Papel 100% algodón 310g · Passepartout museo pH neutro',
    defaultSizeId: '60x90',
    defaultFrameId: 'roble',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/espiral-02-ambiente.webp',
      ambienteWidth: 864,
      ambienteHeight: 1152,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: ['./images/plate-espiral-02.webp'],
    },
    sizes: [
      {
        id: '50x70',
        label: '50×70 cm',
        panels: 1,
        panelWidthCm: 50,
        panelHeightCm: 70,
        gapCm: 0,
        passepartoutCm: 5,
        basePriceArs: 155500,
      },
      {
        id: '60x90',
        label: '60×90 cm',
        panels: 1,
        panelWidthCm: 60,
        panelHeightCm: 90,
        gapCm: 0,
        passepartoutCm: 6,
        basePriceArs: 195000,
      },
      {
        id: '70x100',
        label: '70×100 cm',
        panels: 1,
        panelWidthCm: 70,
        panelHeightCm: 100,
        gapCm: 0,
        passepartoutCm: 7,
        basePriceArs: 231500,
      },
      {
        id: '100x140',
        label: '100×140 cm',
        panels: 1,
        panelWidthCm: 100,
        panelHeightCm: 140,
        gapCm: 0,
        passepartoutCm: 8,
        basePriceArs: 362500,
      },
    ],
  },
  {
    id: 'serie-niebla-austral-01',
    code: 'HG-NA-001',
    indexLabel: 'Obra 04',
    title: 'Serie Niebla Austral 01',
    seriesNote: 'Litoral patagónico en marea baja · Formato apaisado',
    categories: ['Gran Formato', 'Costa B&N'],
    editorialLayout: 'featured',
    badgeLabel: 'Gran Formato · +100 cm',
    specLine: '120×90 cm · Varilla chata Negro Mate · Papel algodón 310g',
    curatorialDescription:
      'Pieza apaisada de gran escala pensada como único punto focal sobre consolas de entrada, aparadores bajos o respaldos de cama.',
    paperSpec: 'Papel 100% algodón 310g · Montaje rígido libre de ácido',
    defaultSizeId: '120x90',
    defaultFrameId: 'negro',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/niebla-austral-01-ambiente.webp',
      ambienteWidth: 895,
      ambienteHeight: 1120,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: ['./images/plate-niebla-01.webp'],
    },
    sizes: [
      {
        id: '70x50',
        label: '70×50 cm (apaisada)',
        panels: 1,
        panelWidthCm: 70,
        panelHeightCm: 50,
        gapCm: 0,
        passepartoutCm: 6,
        basePriceArs: 158000,
      },
      {
        id: '90x60',
        label: '90×60 cm (apaisada)',
        panels: 1,
        panelWidthCm: 90,
        panelHeightCm: 60,
        gapCm: 0,
        passepartoutCm: 7,
        basePriceArs: 198000,
      },
      {
        id: '120x90',
        label: '120×90 cm (apaisada)',
        panels: 1,
        panelWidthCm: 120,
        panelHeightCm: 90,
        gapCm: 0,
        passepartoutCm: 8,
        basePriceArs: 295000,
      },
      {
        id: '140x100',
        label: '140×100 cm (apaisada)',
        panels: 1,
        panelWidthCm: 140,
        panelHeightCm: 100,
        gapCm: 0,
        passepartoutCm: 9,
        basePriceArs: 368000,
      },
    ],
  },
  {
    id: 'triptico-hormigon-01-03',
    code: 'HG-TH-0103',
    indexLabel: 'Obra 05',
    title: 'Tríptico Hormigón 01–03',
    seriesNote: 'Secuencia arquitectónica en tres tiempos: curva, bóveda y escalera',
    categories: ['Dípticos', 'Gran Formato', 'Arquitectura'],
    editorialLayout: 'featured',
    badgeLabel: 'Tríptico · 3 Piezas',
    specLine: '3 × 50×70 cm · Marco caja Petiribí 3 cm · Papel algodón 310g',
    curatorialDescription:
      'Tres registros complementarios de arquitectura brutalista para circulaciones largas o comedores. Cada marco se corta del mismo tablón de Petiribí para mantener continuidad de veta.',
    paperSpec: 'Papel 100% algodón 310g · Tablón hermanado de Petiribí',
    defaultSizeId: 'triptico-50x70',
    defaultFrameId: 'petiribi',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/hormigon-01-03-ambiente.webp',
      ambienteWidth: 895,
      ambienteHeight: 1120,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: [
        './images/plate-hormigon-01.webp',
        './images/plate-hormigon-02.webp',
        './images/plate-hormigon-03.webp',
      ],
    },
    sizes: [
      {
        id: 'triptico-40x60',
        label: '3 × 40×60 cm',
        panels: 3,
        panelWidthCm: 40,
        panelHeightCm: 60,
        gapCm: 6,
        passepartoutCm: 5,
        basePriceArs: 325000,
      },
      {
        id: 'triptico-50x70',
        label: '3 × 50×70 cm',
        panels: 3,
        panelWidthCm: 50,
        panelHeightCm: 70,
        gapCm: 7,
        passepartoutCm: 5,
        basePriceArs: 390000,
      },
      {
        id: 'triptico-60x90',
        label: '3 × 60×90 cm',
        panels: 3,
        panelWidthCm: 60,
        panelHeightCm: 90,
        gapCm: 8,
        passepartoutCm: 6,
        basePriceArs: 488500,
      },
    ],
  },
  {
    id: 'estudio-materia-01',
    code: 'HG-EM-001',
    indexLabel: 'Obra 06',
    title: 'Estudio Materia 01',
    seriesNote: 'Piedra calcárea y corte de sombra · Passepartout 8 cm',
    categories: ['Arquitectura'],
    editorialLayout: 'vertical',
    badgeLabel: 'Passepartout 8 cm',
    specLine: '50×70 cm · Caja Petiribí 3 cm · Passepartout 8 cm',
    curatorialDescription:
      'Formato íntimo con margen de passepartout ancho de 8 cm que concentra la mirada en la trama mineral de la copia. Pensado para rincones de lectura o bibliotecas bajas.',
    paperSpec: 'Papel 100% algodón 310g · Passepartout algodón 8 cm biselado',
    defaultSizeId: '50x70',
    defaultFrameId: 'petiribi',
    defaultGlassId: 'float',
    images: {
      ambiente: './images/estudio-materia-01-ambiente.webp',
      ambienteWidth: 864,
      ambienteHeight: 1152,
      detallePetiribi: './images/detalle-esquina-petiribi.webp',
      detalleRoble: './images/detalle-esquina-roble.webp',
      detalleNegro: './images/detalle-esquina-negro-mate.webp',
      plates: ['./images/plate-materia-01.webp'],
    },
    sizes: [
      {
        id: '50x70',
        label: '50×70 cm',
        panels: 1,
        panelWidthCm: 50,
        panelHeightCm: 70,
        gapCm: 0,
        passepartoutCm: 8,
        basePriceArs: 145000,
      },
      {
        id: '60x90',
        label: '60×90 cm',
        panels: 1,
        panelWidthCm: 60,
        panelHeightCm: 90,
        gapCm: 0,
        passepartoutCm: 8,
        basePriceArs: 181500,
      },
      {
        id: '70x100',
        label: '70×100 cm',
        panels: 1,
        panelWidthCm: 70,
        panelHeightCm: 100,
        gapCm: 0,
        passepartoutCm: 9,
        basePriceArs: 215500,
      },
    ],
  },
];

/** Formateador uniforme de precios en Pesos Argentinos ($485.000 ARS) */
export function formatArs(amount: number, withCurrency = true): string {
  const formatted = `$${Math.round(amount).toLocaleString('es-AR')}`;
  return withCurrency ? `${formatted} ARS` : formatted;
}

/** Formateador de centímetros con coma decimal argentina */
export function formatCm(value: number): string {
  return value.toLocaleString('es-AR', { maximumFractionDigits: 1 });
}

/**
 * Calcula el precio de una obra según medida, madera y vidrio.
 * Respeta el precio base exacto cuando se elige la madera por defecto de la obra y vidrio Float 2 mm.
 */
export function calculateArtworkPrice(
  artwork: Artwork,
  size: SizeVariant,
  frameId: FrameOptionId,
  glassId: GlassOptionId
): number {
  const defaultFrame =
    FRAME_OPTIONS.find((f) => f.id === artwork.defaultFrameId) ?? FRAME_OPTIONS[0];
  const frame = FRAME_OPTIONS.find((f) => f.id === frameId) ?? FRAME_OPTIONS[0];
  const glass = GLASS_OPTIONS.find((g) => g.id === glassId) ?? GLASS_OPTIONS[0];

  const relativeWoodFactor = frame.priceMultiplier / defaultFrame.priceMultiplier;
  const areaM2 =
    ((size.panelWidthCm / 100) * (size.panelHeightCm / 100)) * size.panels;
  const glassAddon = areaM2 * glass.priceDeltaPerM2Ars;

  const raw = size.basePriceArs * relativeWoodFactor + glassAddon;
  return Math.round(raw / 500) * 500;
}

/** Calcula las dimensiones exteriores reales sobre pared (incluyendo espesor de varilla y calles) */
export function calculateWallFootprint(size: SizeVariant): {
  unitExtWidthCm: number;
  unitExtHeightCm: number;
  totalSpanWidthCm: number;
} {
  const frameAddCm = 3.6; // Frente de varilla maciza: 1,8 cm por lado
  const unitExtWidthCm = Math.round((size.panelWidthCm + frameAddCm) * 10) / 10;
  const unitExtHeightCm = Math.round((size.panelHeightCm + frameAddCm) * 10) / 10;
  const totalSpanWidthCm =
    Math.round(
      (unitExtWidthCm * size.panels + size.gapCm * (size.panels - 1)) * 10
    ) / 10;

  return {
    unitExtWidthCm,
    unitExtHeightCm,
    totalSpanWidthCm,
  };
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${GALLERY_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

/* ==========================================================================
   TIPOS Y CÁLCULO PARA EL COTIZADOR DE ENMARCADO A MEDIDA
   ========================================================================== */
export type CustomWorkTypeId = 'lamina' | 'box-relieve' | 'bastidor';
export type CustomWoodId = 'petiribi' | 'roble' | 'kiri' | 'negro';
export type CustomMatCm = 0 | 5 | 8;
export type CustomGlassId = 'comun' | 'museo';

export const CUSTOM_WORK_TYPES: {
  id: CustomWorkTypeId;
  label: string;
  detail: string;
  multiplier: number;
  needsGlass: boolean;
}[] = [
  {
    id: 'lamina',
    label: 'Fotografía / Lámina',
    detail: 'Montaje plano libre de ácido + fondo MDF sellado',
    multiplier: 1.0,
    needsGlass: true,
  },
  {
    id: 'box-relieve',
    label: 'Obra sobre papel con relieve / Box',
    detail: 'Montaje flotante con separador perimetral de 2 cm',
    multiplier: 1.18,
    needsGlass: true,
  },
  {
    id: 'bastidor',
    label: 'Bastidor / Tela',
    detail: 'Marco cajón americano con calle perimetral de 0,8 cm (sin vidrio)',
    multiplier: 1.12,
    needsGlass: false,
  },
];

export const CUSTOM_WOODS: {
  id: CustomWoodId;
  label: string;
  spec: string;
  swatchHex: string;
  ratePerLinearMeterArs: number;
}[] = [
  {
    id: 'petiribi',
    label: 'Petiribí Natural',
    spec: 'Macizo estacionado · Caja 3 cm',
    swatchHex: '#7B5B3E',
    ratePerLinearMeterArs: 36000,
  },
  {
    id: 'roble',
    label: 'Roble Natural',
    spec: 'Macizo europeo/eslavonia · Caja 3 cm',
    swatchHex: '#A98A63',
    ratePerLinearMeterArs: 39000,
  },
  {
    id: 'kiri',
    label: 'Kiri',
    spec: 'Madera liviana veta clara natural',
    swatchHex: '#C5B299',
    ratePerLinearMeterArs: 28000,
  },
  {
    id: 'negro',
    label: 'Negro Mate',
    spec: 'Laqueado poliuretánico a poro cerrado',
    swatchHex: '#1D1D1A',
    ratePerLinearMeterArs: 33500,
  },
];

export function calculateCustomFrameQuote(params: {
  widthCm: number;
  heightCm: number;
  workType: CustomWorkTypeId;
  wood: CustomWoodId;
  matCm: CustomMatCm;
  glass: CustomGlassId;
}) {
  const clampedW = Math.min(160, Math.max(20, params.widthCm || 20));
  const clampedH = Math.min(160, Math.max(20, params.heightCm || 20));

  const workConfig =
    CUSTOM_WORK_TYPES.find((w) => w.id === params.workType) ?? CUSTOM_WORK_TYPES[0];
  const woodConfig =
    CUSTOM_WOODS.find((w) => w.id === params.wood) ?? CUSTOM_WOODS[0];

  const effectiveMatCm = params.workType === 'bastidor' ? 0 : params.matCm;
  const floatGapCm = params.workType === 'bastidor' ? 0.8 : 0;
  const mouldingFaceCm = 1.8;

  const innerOpeningWidthCm = clampedW + effectiveMatCm * 2 + floatGapCm * 2;
  const innerOpeningHeightCm = clampedH + effectiveMatCm * 2 + floatGapCm * 2;

  const outerWidthCm =
    Math.round((innerOpeningWidthCm + mouldingFaceCm * 2) * 10) / 10;
  const outerHeightCm =
    Math.round((innerOpeningHeightCm + mouldingFaceCm * 2) * 10) / 10;

  const perimeterMeters = ((outerWidthCm + outerHeightCm) * 2) / 100;
  const areaM2 = (innerOpeningWidthCm / 100) * (innerOpeningHeightCm / 100);

  const woodCost = perimeterMeters * woodConfig.ratePerLinearMeterArs;
  const backingAndCraftCost = 24000 + areaM2 * 28000;
  const matCost =
    effectiveMatCm > 0
      ? 16000 + areaM2 * (effectiveMatCm === 8 ? 29000 : 21000)
      : 0;

  let glassCost = 0;
  if (workConfig.needsGlass) {
    glassCost =
      params.glass === 'museo'
        ? areaM2 * 88000 + 12000
        : areaM2 * 26000 + 6000;
  }

  const subtotal =
    (woodCost + backingAndCraftCost + matCost + glassCost) * workConfig.multiplier;
  const estimatedArs = Math.round(subtotal / 500) * 500;

  return {
    clampedW,
    clampedH,
    effectiveMatCm,
    outerWidthCm,
    outerHeightCm,
    needsGlass: workConfig.needsGlass,
    estimatedArs,
  };
}
