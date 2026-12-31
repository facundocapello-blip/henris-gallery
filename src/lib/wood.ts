import type { FrameId } from '../data/catalog';

export type WoodId = Exclude<FrameId, 'lamina'>;
type Rgb = [number, number, number];

export const WOODS: Record<WoodId, { base: Rgb; grain: Rgb; strength: number; rough: number }> = {
  negro: { base: [22, 22, 21], grain: [12, 12, 12], strength: 0.35, rough: 0.5 },
  blanco: { base: [244, 243, 240], grain: [212, 210, 205], strength: 0.3, rough: 0.55 },
  madera: { base: [166, 124, 82], grain: [112, 78, 46], strength: 1, rough: 0.6 },
};

const cache = new Map<WoodId, HTMLCanvasElement>();

/** Madera dibujada con la veta a lo largo; se repite sin corte. */
export function woodCanvas(id: WoodId): HTMLCanvasElement {
  const saved = cache.get(id);
  if (saved) return saved;
  const { base, grain, strength } = WOODS[id];
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const x = c.getContext('2d')!;
  let seed = 71 + Object.keys(WOODS).indexOf(id) * 977;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rgb = (a: number[], o: number) => `rgba(${a.map(Math.round)},${o * strength})`;
  const light = base.map((v) => Math.min(255, v * 1.28 + 6));
  x.fillStyle = `rgb(${base})`;
  x.fillRect(0, 0, 1024, 512);
  const line = (y: number, amp: number, phase: number, width: number, color: string) => {
    x.strokeStyle = color;
    x.lineWidth = width;
    x.beginPath();
    for (let i = 0; i <= 1024; i += 16) {
      const a = (i / 1024) * Math.PI * 2;
      x.lineTo(i, y + amp * Math.sin(a + phase) + amp * 0.45 * Math.sin(a * 3 + phase * 2.3));
    }
    x.stroke();
  };
  for (let i = 0; i < 34; i++)
    line(rnd() * 512, 4 + rnd() * 12, rnd() * 6, 8 + rnd() * 26, rgb(rnd() < 0.5 ? grain : light, 0.06 + rnd() * 0.12));
  for (let i = 0; i < 190; i++)
    line(rnd() * 512, 3 + rnd() * 9, rnd() * 6, 0.7 + rnd() * 2.6, rgb(rnd() < 0.72 ? grain : light, 0.12 + rnd() * 0.34));
  for (let i = 0; i < 1500; i++) {
    x.fillStyle = rgb(grain, 0.15 + rnd() * 0.35);
    x.fillRect(rnd() * 1024, rnd() * 512, 8 + rnd() * 46, 0.8 + rnd() * 1.1);
  }
  cache.set(id, c);
  return c;
}
