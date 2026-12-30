/**
 * Enmarcado a medida. Las tarifas son las que ya traía el cotizador anterior:
 * falta que Mati las confirme, por eso el resultado se muestra siempre como estimado.
 */
export const WORKS = [
  { id: 'lamina', label: 'Foto o lámina', factor: 1, glass: true },
  { id: 'relieve', label: 'Obra con relieve', factor: 1.18, glass: true },
  { id: 'tela', label: 'Tela en bastidor', factor: 1.12, glass: false },
] as const;
export const WOODS = [
  { id: 'petiribi', label: 'Petiribí', color: '#7b5b3e', perMeter: 36000 },
  { id: 'roble', label: 'Roble', color: '#a98a63', perMeter: 39000 },
  { id: 'kiri', label: 'Kiri', color: '#c5b299', perMeter: 28000 },
  { id: 'negro', label: 'Negro mate', color: '#1d1d1a', perMeter: 33500 },
] as const;
export const MATS = [
  { cm: 0, label: 'Sin paspartú' },
  { cm: 5, label: '5 cm' },
  { cm: 8, label: '8 cm' },
] as const;
export const GLASSES = [
  { id: 'comun', label: 'Vidrio común' },
  { id: 'museo', label: 'Antirreflejo' },
] as const;

export type Work = (typeof WORKS)[number];
export type Wood = (typeof WOODS)[number];
export type GlassId = (typeof GLASSES)[number]['id'];

export const MIN_CM = 20;
export const MAX_CM = 160;

export function estimate(p: { w: number; h: number; work: Work; wood: Wood; matCm: number; glass: GlassId }) {
  const mat = p.work.glass ? p.matCm : 0;
  const gap = p.work.glass ? 0 : 0.8;
  const innerW = p.w + (mat + gap) * 2;
  const innerH = p.h + (mat + gap) * 2;
  const outerW = Math.round((innerW + 3.6) * 10) / 10;
  const outerH = Math.round((innerH + 3.6) * 10) / 10;
  const meters = ((outerW + outerH) * 2) / 100;
  const area = (innerW * innerH) / 10000;
  const matCost = mat ? 16000 + area * (mat === 8 ? 29000 : 21000) : 0;
  const glassCost = !p.work.glass ? 0 : p.glass === 'museo' ? area * 88000 + 12000 : area * 26000 + 6000;
  const total = (meters * p.wood.perMeter + 24000 + area * 28000 + matCost + glassCost) * p.work.factor;
  return { mat, outerW, outerH, price: Math.round(total / 500) * 500 };
}
