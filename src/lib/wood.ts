import type { FrameId } from '../data/catalog';

export type WoodId = Exclude<FrameId, 'lamina'>;

/** Las texturas salen de una foto de roble con herramientas/marcos.py. */
const DIR = './images/marcos/';
/** Tabla con la veta a lo largo, para el 3D y las muestras. */
export const boardSrc = (id: WoodId) => `${DIR}tabla-${id}.webp`;
/** Marco armado de 1000 × 1000, con varillas de 80. */
export const frameSrc = (id: WoodId) => `${DIR}marco-${id}.webp`;
export const FRAME_SLICE = 80;
export const ROUGHNESS: Record<WoodId, number> = { negro: 0.5, blanco: 0.55, madera: 0.62 };
