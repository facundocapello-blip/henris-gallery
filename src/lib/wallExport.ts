import { FRAME_SLICE, frameSrc } from './wood';
import { FrameId, Product, Size, dimensions, findFrame, money, photoSrc, priceOf } from '../data/catalog';

/** Medidas del cuadro en cm, compartidas entre la pantalla y la imagen exportada. */
export const MOULDING_CM = 1.8;
export const MAT_CM = 6;

export function pieceLayout(product: Product, size: Size, frame: FrameId) {
  const { w, h } = dimensions(product, size);
  const framed = frame !== 'lamina';
  const border = framed ? MOULDING_CM : 0;
  const mat = framed && size.mat ? MAT_CM : 0;
  return { w, h, border, mat, photoW: w - (border + mat) * 2, photoH: h - (border + mat) * 2 };
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('blob:')) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });

interface MontageParams {
  room: string;
  product: Product;
  size: Size;
  frame: FrameId;
  wallCm: number;
  /** Centro del cuadro, en porcentaje de la foto. */
  x: number;
  y: number;
}

/** Arma un JPG con la pared y el cuadro a escala. Funciona porque las fotos se sirven desde el mismo sitio. */
export async function renderMontage({ room, product, size, frame, wallCm, x, y }: MontageParams): Promise<Blob> {
  const [wall, photo, moulding] = await Promise.all([
    loadImage(room),
    loadImage(photoSrc(product, 768)),
    frame === 'lamina' ? null : loadImage(frameSrc(frame)),
  ]);
  const scale = Math.min(1, 1600 / wall.naturalWidth);
  const W = Math.round(wall.naturalWidth * scale);
  const H = Math.round(wall.naturalHeight * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.drawImage(wall, 0, 0, W, H);

  const k = W / wallCm;
  const p = pieceLayout(product, size, frame);
  const left = (x / 100) * W - (p.w * k) / 2;
  const top = (y / 100) * H - (p.h * k) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(20,18,15,.36)';
  ctx.shadowBlur = 3.8 * k;
  ctx.shadowOffsetX = 1.6 * k;
  ctx.shadowOffsetY = 2.2 * k;
  ctx.fillStyle = findFrame(frame)?.color ?? '#ffffff';
  ctx.fillRect(left, top, p.w * k, p.h * k);
  ctx.restore();
  const b = p.border * k;
  if (p.mat) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(left + b, top + b, p.w * k - b * 2, p.h * k - b * 2);
  }

  const unit = photo.naturalWidth / 300;
  const [l, t, r, bottom] = product.box;
  let sw = (r - l - 8) * unit;
  let sh = (bottom - t - 8) * unit;
  let sx = (l + 2) * unit;
  let sy = (t + 2) * unit;
  const ratio = p.photoW / p.photoH;
  if (sw / sh > ratio) {
    sx += (sw - sh * ratio) / 2;
    sw = sh * ratio;
  } else {
    sy += (sh - sw / ratio) / 2;
    sh = sw / ratio;
  }
  const inset = (p.border + p.mat) * k;
  ctx.drawImage(photo, sx, sy, sw, sh, left + inset, top + inset, p.photoW * k, p.photoH * k);

  if (moulding) {
    // Marco en nueve partes: las esquinas quedan enteras y las varillas se estiran
    const S = moulding.naturalWidth;
    const from = [0, FRAME_SLICE, S - FRAME_SLICE, S];
    const xs = [0, b, p.w * k - b, p.w * k];
    const ys = [0, b, p.h * k - b, p.h * k];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        if (i !== 1 || j !== 1)
          ctx.drawImage(moulding, from[i], from[j], from[i + 1] - from[i], from[j + 1] - from[j], left + xs[i], top + ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
  }

  return withCaption(canvas, product, size, frame);
}

/** Suma al pie el nombre, la medida y el precio, y lo pasa a JPG. */
export async function withCaption(scene: HTMLCanvasElement, product: Product, size: Size, frame: FrameId): Promise<Blob> {
  const W = scene.width;
  const H = scene.height;
  const foot = Math.max(56, Math.round(W * 0.05));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H + foot;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.drawImage(scene, 0, 0);
  await document.fonts.load('640 20px Archivo');
  ctx.fillStyle = '#75563b';
  ctx.fillRect(0, H, W, foot);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.font = `640 ${Math.round(foot * 0.34)}px Archivo, sans-serif`;
  ctx.fillText(`Henris Gallery: ${product.title}`, W * 0.025, H + foot / 2, W * 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(`${size.label} cm, ${money(priceOf(size, frame))}`, W * 0.975, H + foot / 2, W * 0.42);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo exportar'))), 'image/jpeg', 0.92),
  );
}
