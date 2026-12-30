import {
  Artwork,
  FRAME_OPTIONS,
  FrameOptionId,
  SizeVariant,
  calculateWallFootprint,
  formatArs,
  formatCm,
} from '../data/artworks';
import { LightDirection } from '../components/FramedArtworkPreview';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const ir = img.naturalWidth / img.naturalHeight;
  const dr = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (ir > dr) {
    sw = img.naturalHeight * dr;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dr;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export interface WallExportParams {
  roomSrc: string;
  artwork: Artwork;
  size: SizeVariant;
  frameId: FrameOptionId;
  passepartoutCm: number;
  wallWidthCm: number;
  posXPct: number;
  posYPct: number;
  lightDirection: LightDirection;
  ambientBrightness: number;
  priceArs: number;
}

export async function renderWallMontageJpeg(
  params: WallExportParams
): Promise<{ blob: Blob; filename: string }> {
  const roomImg = await loadImage(params.roomSrc);
  const plateImgs = await Promise.all(
    Array.from({ length: params.size.panels }, (_, idx) =>
      loadImage(params.artwork.images.plates[idx] ?? params.artwork.images.plates[0])
    )
  );

  const maxOutWidth = 1600;
  const scaleOut = Math.min(1, maxOutWidth / Math.max(1, roomImg.naturalWidth));
  const photoW = Math.round(roomImg.naturalWidth * scaleOut);
  const photoH = Math.round(roomImg.naturalHeight * scaleOut);
  const footerH = Math.max(64, Math.round(photoW * 0.052));

  const canvas = document.createElement('canvas');
  canvas.width = photoW;
  canvas.height = photoH + footerH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  // 1. Foto de pared de fondo
  ctx.fillStyle = '#ECE8E1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(roomImg, 0, 0, photoW, photoH);

  // 2. Geometría exacta en px sobre el canvas
  const fp = calculateWallFootprint(params.size);
  const pxPerCm = photoW / params.wallWidthCm;
  const unitW = fp.unitExtWidthCm * pxPerCm;
  const unitH = fp.unitExtHeightCm * pxPerCm;
  const gapPx = params.size.panels > 1 ? params.size.gapCm * pxPerCm : 0;
  const totalW = unitW * params.size.panels + gapPx * (params.size.panels - 1);
  const mouldingPx = Math.max(3, 1.8 * pxPerCm);
  const matPx = params.passepartoutCm <= 0 ? 0 : params.passepartoutCm * pxPerCm;

  const centerX = (params.posXPct / 100) * photoW;
  const centerY = (params.posYPct / 100) * photoH;
  const startX = centerX - totalW / 2;
  const startY = centerY - unitH / 2;

  const frameObj =
    FRAME_OPTIONS.find((f) => f.id === params.frameId) ?? FRAME_OPTIONS[0];

  const shadowDist = Math.max(5, 2.5 * pxPerCm);
  const shadowBlur = Math.max(8, 3.8 * pxPerCm);
  const sxOff =
    params.lightDirection === 'left'
      ? shadowDist
      : params.lightDirection === 'right'
      ? -shadowDist
      : 0;
  const syOff =
    params.lightDirection === 'none'
      ? 0
      : params.lightDirection === 'top'
      ? shadowDist
      : shadowDist * 0.72;

  // 3. Dibujar cada cuadro enmarcado
  for (let i = 0; i < params.size.panels; i++) {
    const x = startX + i * (unitW + gapPx);
    const y = startY;

    // Sombra física de caja 3 cm
    ctx.save();
    if (params.lightDirection !== 'none') {
      ctx.shadowColor = 'rgba(20, 18, 15, 0.36)';
      ctx.shadowBlur = shadowBlur;
      ctx.shadowOffsetX = sxOff;
      ctx.shadowOffsetY = syOff;
    }
    ctx.fillStyle = frameObj.swatchHex;
    ctx.fillRect(x, y, unitW, unitH);
    ctx.restore();

    // Borde sutil interior del perfil de madera + luz ambiental
    ctx.save();
    if (params.ambientBrightness !== 1) {
      ctx.filter = `brightness(${params.ambientBrightness.toFixed(2)})`;
    }
    ctx.strokeStyle = frameObj.woodGrainHex;
    ctx.lineWidth = Math.max(1, mouldingPx * 0.22);
    ctx.strokeRect(x + 0.5, y + 0.5, unitW - 1, unitH - 1);

    // Passepartout algodón
    const innerX = x + mouldingPx;
    const innerY = y + mouldingPx;
    const innerW = Math.max(4, unitW - mouldingPx * 2);
    const innerH = Math.max(4, unitH - mouldingPx * 2);
    ctx.fillStyle = '#F9F7F2';
    ctx.fillRect(innerX, innerY, innerW, innerH);

    // Fotografía
    const artX = innerX + matPx;
    const artY = innerY + matPx;
    const artW = Math.max(4, innerW - matPx * 2);
    const artH = Math.max(4, innerH - matPx * 2);
    drawCoverImage(ctx, plateImgs[i], artX, artY, artW, artH);

    // Corte biselado del passepartout
    ctx.strokeStyle = 'rgba(22, 22, 20, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(artX, artY, artW, artH);
    ctx.restore();
  }

  // 4. Banda técnica inferior de galería (ideal para WhatsApp y arquitectos)
  ctx.fillStyle = '#161614';
  ctx.fillRect(0, photoH, photoW, footerH);

  const padX = Math.round(photoW * 0.03);
  const baseFont = Math.max(13, Math.round(footerH * 0.27));
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F6F4F0';
  ctx.font = `500 ${baseFont}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.fillText(
    `HENRIS GALLERY  ·  ${params.artwork.title}`,
    padX,
    photoH + footerH / 2
  );

  ctx.fillStyle = '#CECAC2';
  ctx.font = `400 ${Math.max(11, Math.round(baseFont * 0.82))}px monospace`;
  ctx.textAlign = 'right';
  const rightSpec = `${params.size.label} (${formatCm(
    fp.totalSpanWidthCm
  )}×${formatCm(fp.unitExtHeightCm)} cm ext.) · ${
    frameObj.shortLabel
  } · ${formatArs(params.priceArs)}`;
  ctx.fillText(rightSpec, photoW - padX, photoH + footerH / 2);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('No se pudo exportar JPG'))),
      'image/jpeg',
      0.92
    );
  });

  return {
    blob,
    filename: `henris-montaje-${params.artwork.id}.jpg`,
  };
}
