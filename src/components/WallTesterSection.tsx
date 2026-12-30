import React, { useEffect, useRef, useState } from 'react';
import {
  ARTWORKS,
  Artwork,
  FRAME_OPTIONS,
  FrameOptionId,
  GLASS_OPTIONS,
  GlassOptionId,
  WALL_EMPTY_ROOM_SRC,
  buildWhatsAppUrl,
  calculateArtworkPrice,
  calculateWallFootprint,
  formatArs,
  formatCm,
} from '../data/artworks';
import { FramedArtworkPreview, LightDirection } from './FramedArtworkPreview';
import { ConfiguredCartItem } from './ArtworkDetailModal';
import { renderWallMontageJpeg } from '../lib/wallExport';
import { trackEvent } from '../lib/tracking';

interface WallTesterSectionProps {
  presetSelection: {
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
    glassId: GlassOptionId;
  } | null;
  onAddToCart: (item: ConfiguredCartItem) => void;
  onOpenArtworkDetail: (artwork: Artwork) => void;
}

const MAT_OPTIONS_CM = [0, 5, 7, 8] as const;

const LIGHT_DIRECTIONS: { id: LightDirection; label: string }[] = [
  { id: 'left', label: 'Luz izq.' },
  { id: 'top', label: 'Cenital' },
  { id: 'right', label: 'Luz der.' },
];

const RULER_PRESETS = [
  { label: 'Consola 140 cm', cm: 140 },
  { label: 'Cama 160 cm', cm: 160 },
  { label: 'Sillón 220 cm', cm: 220 },
];

export const WallTesterSection: React.FC<WallTesterSectionProps> = ({
  presetSelection,
  onAddToCart,
  onOpenArtworkDetail,
}) => {
  const [selectedArtworkId, setSelectedArtworkId] = useState<string>(
    ARTWORKS[0].id
  );
  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    ARTWORKS[0].defaultSizeId
  );
  const [selectedFrameId, setSelectedFrameId] = useState<FrameOptionId>(
    ARTWORKS[0].defaultFrameId
  );
  const [glassId, setGlassId] = useState<GlassOptionId>(
    ARTWORKS[0].defaultGlassId
  );
  const [matOverrideCm, setMatOverrideCm] = useState<number>(
    ARTWORKS[0].sizes.find((s) => s.id === ARTWORKS[0].defaultSizeId)
      ?.passepartoutCm ?? 7
  );

  // Escena y realismo
  const [uploadedWallUrl, setUploadedWallUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>(
    'Tu foto se procesa únicamente en tu dispositivo, sin subirse a ningún servidor.'
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [wallWidthCm, setWallWidthCm] = useState<number>(305);
  const [isCalibratedByRuler, setIsCalibratedByRuler] = useState<boolean>(false);
  const [lightDirection, setLightDirection] = useState<LightDirection>('left');
  const [ambientBrightness, setAmbientBrightness] = useState<number>(1.0);
  const [positionPct, setPositionPct] = useState<{ x: number; y: number }>({
    x: 50,
    y: 36,
  });

  // Modo regla de calibración sobre la foto
  const [rulerMode, setRulerMode] = useState<boolean>(false);
  const [rulerA, setRulerA] = useState<{ x: number; y: number }>({
    x: 20,
    y: 66,
  });
  const [rulerB, setRulerB] = useState<{ x: number; y: number }>({
    x: 80,
    y: 66,
  });
  const [rulerRefCm, setRulerRefCm] = useState<string>('220');

  // Estado de exportación JPG
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(760);

  const dragRef = useRef<{
    kind: 'piece' | 'rulerA' | 'rulerB' | null;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  }>({
    kind: null,
    startClientX: 0,
    startClientY: 0,
    originX: 50,
    originY: 36,
  });

  useEffect(() => {
    if (!presetSelection) return;
    const found =
      ARTWORKS.find((a) => a.id === presetSelection.artworkId) ?? ARTWORKS[0];
    const sz =
      found.sizes.find((s) => s.id === presetSelection.sizeId) ??
      found.sizes[0];
    setSelectedArtworkId(found.id);
    setSelectedSizeId(sz.id);
    setSelectedFrameId(presetSelection.frameId);
    setGlassId(presetSelection.glassId);
    setMatOverrideCm(sz.passepartoutCm);
  }, [presetSelection]);

  useEffect(() => {
    return () => {
      if (uploadedWallUrl) URL.revokeObjectURL(uploadedWallUrl);
    };
  }, [uploadedWallUrl]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const currentArtwork: Artwork =
    ARTWORKS.find((a) => a.id === selectedArtworkId) ?? ARTWORKS[0];
  const currentSize =
    currentArtwork.sizes.find((s) => s.id === selectedSizeId) ??
    currentArtwork.sizes[0];
  const currentFrame =
    FRAME_OPTIONS.find((f) => f.id === selectedFrameId) ?? FRAME_OPTIONS[0];
  const currentGlass =
    GLASS_OPTIONS.find((g) => g.id === glassId) ?? GLASS_OPTIONS[0];

  const footprint = calculateWallFootprint(currentSize);
  const livePrice = calculateArtworkPrice(
    currentArtwork,
    currentSize,
    selectedFrameId,
    glassId
  );

  const pxPerCm = Math.max(0.5, stageWidth / wallWidthCm);
  const activeRoomSrc = uploadedWallUrl ?? WALL_EMPTY_ROOM_SRC;

  const handleArtworkChange = (newId: string) => {
    const found = ARTWORKS.find((a) => a.id === newId) ?? ARTWORKS[0];
    const defSize =
      found.sizes.find((s) => s.id === found.defaultSizeId) ?? found.sizes[0];
    setSelectedArtworkId(found.id);
    setSelectedSizeId(defSize.id);
    setSelectedFrameId(found.defaultFrameId);
    setGlassId(found.defaultGlassId);
    setMatOverrideCm(defSize.passepartoutCm);
  };

  const handleSizeChange = (newSizeId: string) => {
    const sz =
      currentArtwork.sizes.find((s) => s.id === newSizeId) ??
      currentArtwork.sizes[0];
    setSelectedSizeId(sz.id);
    setMatOverrideCm(sz.passepartoutCm);
  };

  const receivePhotoFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setExportNotice(null);

    if (
      /\.heic$|\.heif$/i.test(file.name) ||
      file.type === 'image/heic' ||
      file.type === 'image/heif'
    ) {
      setUploadError(
        'Los archivos .HEIC de iPhone no siempre se abren en el navegador. Guardala como JPG/PNG o mandánosla directo por WhatsApp.'
      );
      return;
    }

    if (!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)) {
      setUploadError(
        'Formato no compatible. Probá con una foto JPG, PNG o WebP.'
      );
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    const probe = new Image();
    probe.onload = () => {
      setUploadedWallUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setPositionPct({ x: 50, y: 42 });
      setIsCalibratedByRuler(false);
      setUploadStatus(
        'Foto cargada en tu navegador. Usá «Calibrar con regla» sobre tu sillón o pared para ver el tamaño real en cm.'
      );
      trackEvent('WallSimulatorUpload', { artwork: currentArtwork.id });
    };
    probe.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      setUploadError(
        'No pudimos leer esa imagen. Probá con otro JPG/PNG o enviánosla por WhatsApp.'
      );
    };
    probe.src = nextUrl;
  };

  const startDrag = (
    kind: 'piece' | 'rulerA' | 'rulerB',
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const origin =
      kind === 'piece' ? positionPct : kind === 'rulerA' ? rulerA : rulerB;
    dragRef.current = {
      kind,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: origin.x,
      originY: origin.y,
    };
  };

  const moveDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current.kind || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - dragRef.current.startClientX) / rect.width) * 100;
    const dy = ((e.clientY - dragRef.current.startClientY) / rect.height) * 100;
    const nx = Math.min(94, Math.max(6, dragRef.current.originX + dx));
    const ny = Math.min(92, Math.max(8, dragRef.current.originY + dy));

    if (dragRef.current.kind === 'piece') {
      setPositionPct({ x: nx, y: ny });
    } else if (dragRef.current.kind === 'rulerA') {
      setRulerA({ x: nx, y: ny });
    } else if (dragRef.current.kind === 'rulerB') {
      setRulerB({ x: nx, y: ny });
    }
  };

  const endDrag = () => {
    dragRef.current.kind = null;
  };

  const handlePieceKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 6 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPositionPct((p) => ({ ...p, x: Math.max(8, p.x - step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPositionPct((p) => ({ ...p, x: Math.min(92, p.x + step) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPositionPct((p) => ({ ...p, y: Math.max(10, p.y - step) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPositionPct((p) => ({ ...p, y: Math.min(88, p.y + step) }));
    }
  };

  const applyRulerCalibration = () => {
    const cmVal = Number(rulerRefCm);
    if (!Number.isFinite(cmVal) || cmVal < 30 || cmVal > 800) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPx = ((rulerB.x - rulerA.x) / 100) * rect.width;
    const dyPx = ((rulerB.y - rulerA.y) / 100) * rect.height;
    const distPx = Math.hypot(dxPx, dyPx);
    if (distPx < 24) return;

    const computedWallWidth = Math.round(
      Math.min(620, Math.max(140, (cmVal * rect.width) / distPx))
    );
    setWallWidthCm(computedWallWidth);
    setIsCalibratedByRuler(true);
    setRulerMode(false);
    trackEvent('WallSimulatorCalibrate', {
      ref_cm: cmVal,
      wall_width_cm: computedWallWidth,
    });
  };

  const buildSpecWhatsAppText = (exportedFile: boolean) =>
    [
      exportedFile
        ? 'Hola Henris Gallery, armé este montaje en el simulador de la web y te adjunto la imagen:'
        : 'Hola Henris Gallery, quiero recibir 2 fotomontajes a escala con luz y perspectiva real:',
      `• Obra: ${currentArtwork.title} (${currentArtwork.code})`,
      `• Medida: ${currentSize.label} (exterior ${formatCm(
        footprint.totalSpanWidthCm
      )} × ${formatCm(footprint.unitExtHeightCm)} cm)`,
      `• Marco: ${currentFrame.label} · Passepartout ${matOverrideCm} cm`,
      `• Vidrio: ${currentGlass.shortLabel}`,
      `• Valor de referencia: ${formatArs(livePrice)}`,
      isCalibratedByRuler
        ? `• Escala calibrada sobre pared de ~${wallWidthCm} cm`
        : '• Escala orientativa de simulador',
    ].join('\n');

  const handleExportAndWhatsApp = async () => {
    setExporting(true);
    setExportNotice(null);
    try {
      const { blob, filename } = await renderWallMontageJpeg({
        roomSrc: activeRoomSrc,
        artwork: currentArtwork,
        size: currentSize,
        frameId: selectedFrameId,
        passepartoutCm: matOverrideCm,
        wallWidthCm,
        posXPct: positionPct.x,
        posYPct: positionPct.y,
        lightDirection,
        ambientBrightness,
        priceArs: livePrice,
      });

      trackEvent('WallSimulatorExport', {
        artwork: currentArtwork.id,
        size: currentSize.id,
        frame: selectedFrameId,
        calibrated: isCalibratedByRuler,
      });

      const file = new File([blob], filename, { type: 'image/jpeg' });
      const msgText = buildSpecWhatsAppText(true);

      // En celulares (dispositivos táctiles), Web Share API comparte directo la foto armada a WhatsApp
      const isTouchMobile =
        typeof window !== 'undefined' &&
        window.matchMedia('(pointer: coarse)').matches;
      if (
        isTouchMobile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: `Henris Gallery — ${currentArtwork.title}`,
            text: msgText,
          });
          setExportNotice('Montaje compartido con ficha técnica incluida.');
          return;
        } catch {
          // Si el usuario cancela el sheet nativo, hacemos descarga limpia como respaldo
        }
      }

      // Descarga JPG + link directo a WhatsApp
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);

      setExportNotice(
        `Descargamos «${filename}» con tu ficha técnica al pie. Adjuntala en WhatsApp para que el taller confirme medidas.`
      );
      window.open(buildWhatsAppUrl(msgText), '_blank', 'noopener,noreferrer');
    } catch {
      setExportNotice(
        'No pudimos generar la imagen en este navegador. Podés enviarnos tu foto directo por WhatsApp.'
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <section
      id="probalo-en-tu-pared"
      className="wall-section section-pad"
      aria-label="Simulador interactivo Probalo en tu pared"
    >
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow eyebrow-oak" style={{ marginBottom: '10px' }}>
              SIMULADOR A ESCALA REAL · 100% EN TU DISPOSITIVO
            </p>
            <h2 className="section-title">
              Probalo en <em>tu pared</em>
            </h2>
          </div>
          <p className="body-copy">
            Subí una foto frontal de tu ambiente, calibrá la escala sobre tu
            sillón o mueble y probá medidas, maderas y luz antes de encargar.
          </p>
        </div>

        <div className="wall-pro-grid">
          {/* Escenario interactivo */}
          <div className="wall-stage-shell">
            <div
              ref={stageRef}
              className="wall-stage"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                receivePhotoFile(e.dataTransfer.files?.[0]);
              }}
            >
              <img
                src={activeRoomSrc}
                width={1536}
                height={1024}
                draggable={false}
                className="wall-stage-img"
                alt={
                  uploadedWallUrl
                    ? 'Fotografía subida de tu ambiente'
                    : 'Pared mineral de ejemplo sobre consola de madera'
                }
              />

              {/* Cuadro movible y escalable en cm reales */}
              <div
                className="wall-piece-layer"
                style={{
                  left: `${positionPct.x}%`,
                  top: `${positionPct.y}%`,
                  pointerEvents: rulerMode ? 'none' : 'auto',
                  opacity: rulerMode ? 0.55 : 1,
                }}
                onPointerDown={(e) => startDrag('piece', e)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={handlePieceKeyDown}
                role="group"
                tabIndex={0}
                aria-label={`Obra ${currentArtwork.title}, ${formatCm(
                  footprint.totalSpanWidthCm
                )} por ${formatCm(
                  footprint.unitExtHeightCm
                )} cm. Usá las flechas del teclado para ubicarla.`}
              >
                <FramedArtworkPreview
                  artwork={currentArtwork}
                  size={currentSize}
                  frameId={selectedFrameId}
                  passepartoutOverrideCm={matOverrideCm}
                  pxPerCm={pxPerCm}
                  lightDirection={lightDirection}
                  ambientBrightness={ambientBrightness}
                />
              </div>

              {/* Regla de calibración de 2 puntos sobre el mueble/pared */}
              {rulerMode && (
                <div className="ruler-overlay">
                  <svg className="ruler-svg" aria-hidden="true">
                    <line
                      x1={`${rulerA.x}%`}
                      y1={`${rulerA.y}%`}
                      x2={`${rulerB.x}%`}
                      y2={`${rulerB.y}%`}
                      stroke="#F6F4F0"
                      strokeWidth="3"
                    />
                    <line
                      x1={`${rulerA.x}%`}
                      y1={`${rulerA.y}%`}
                      x2={`${rulerB.x}%`}
                      y2={`${rulerB.y}%`}
                      stroke="#161614"
                      strokeWidth="1.5"
                      strokeDasharray="6 4"
                    />
                  </svg>

                  <div
                    className="ruler-badge"
                    style={{
                      left: `${(rulerA.x + rulerB.x) / 2}%`,
                      top: `${(rulerA.y + rulerB.y) / 2}%`,
                    }}
                  >
                    Referencia: {rulerRefCm || '—'} cm
                  </div>

                  <button
                    type="button"
                    className="ruler-handle"
                    style={{ left: `${rulerA.x}%`, top: `${rulerA.y}%` }}
                    aria-label="Extremo izquierdo de la regla de calibración"
                    onPointerDown={(e) => startDrag('rulerA', e)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                  >
                    <span className="ruler-handle-dot" />
                  </button>

                  <button
                    type="button"
                    className="ruler-handle"
                    style={{ left: `${rulerB.x}%`, top: `${rulerB.y}%` }}
                    aria-label="Extremo derecho de la regla de calibración"
                    onPointerDown={(e) => startDrag('rulerB', e)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                  >
                    <span className="ruler-handle-dot" />
                  </button>
                </div>
              )}
            </div>

            <div className="wall-stage-bar">
              <p className="spec-mono">
                {isCalibratedByRuler
                  ? `Escala calibrada (~${wallWidthCm} cm de paño visible) · Obra ${formatCm(
                      footprint.totalSpanWidthCm
                    )} × ${formatCm(footprint.unitExtHeightCm)} cm`
                  : `Ancho visible estimado: ${wallWidthCm} cm · Arrastrá la obra o usá las flechas`}
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setRulerMode((v) => !v)}
                >
                  {rulerMode ? 'Cancelar regla' : 'Calibrar con regla'}
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() =>
                    setPositionPct({ x: 50, y: uploadedWallUrl ? 44 : 36 })
                  }
                >
                  Centrar obra
                </button>
              </div>
            </div>

            {/* Panel de calibración cuando está activa la regla */}
            {rulerMode && (
              <div className="wall-calib-panel" role="region" aria-label="Calibrar escala con regla">
                <span className="eyebrow eyebrow-oak">
                  PASO 1 · APOYÁ LOS 2 PUNTOS SOBRE UN MUEBLE O PARED CONOCIDA
                </span>
                <div className="preset-row" style={{ marginTop: 0 }}>
                  {RULER_PRESETS.map((p) => (
                    <button
                      key={p.cm}
                      type="button"
                      className="preset-chip"
                      aria-pressed={Number(rulerRefCm) === p.cm}
                      onClick={() => setRulerRefCm(String(p.cm))}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <label style={{ flex: '1 1 150px' }}>
                    <span className="field-label">Medida real de esa línea (cm)</span>
                    <input
                      type="number"
                      min={30}
                      max={800}
                      inputMode="numeric"
                      className="input-field"
                      value={rulerRefCm}
                      onChange={(e) => setRulerRefCm(e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={applyRulerCalibration}
                  >
                    Aplicar escala real
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="quoter-notice" role="alert">
                {uploadError}
              </div>
            )}

            {exportNotice && (
              <div className="quoter-notice" role="status" aria-live="polite">
                {exportNotice}
              </div>
            )}
          </div>

          {/* Controles Pro del Simulador */}
          <div className="wall-controls">
            {/* 1. Foto del ambiente */}
            <div className="wall-card-group">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <span className="eyebrow">
                  {uploadedWallUrl ? 'Tu ambiente' : 'Ambiente de ejemplo'}
                </span>
                {uploadedWallUrl && (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      setUploadedWallUrl(null);
                      setUploadError(null);
                      setIsCalibratedByRuler(false);
                      setWallWidthCm(305);
                      setPositionPct({ x: 50, y: 36 });
                      setUploadStatus(
                        'Tu foto se procesa únicamente en tu dispositivo, sin subirse a ningún servidor.'
                      );
                    }}
                  >
                    Quitar foto
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
                hidden
                onChange={(e) => {
                  receivePhotoFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <span>
                  {uploadedWallUrl
                    ? 'Cambiar foto de mi pared'
                    : 'Subir foto de mi pared'}
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M12 16V2m-6 6 6-6 6 6M3 14v7h18v-7" />
                </svg>
              </button>

              <p className="spec-mono" role="status">
                {uploadStatus}
              </p>
            </div>

            {/* 2. Obra, medida, madera y passepartout en vivo */}
            <div className="wall-card-group">
              <label>
                <span className="field-label">Obra</span>
                <select
                  className="select-field"
                  value={currentArtwork.id}
                  onChange={(e) => handleArtworkChange(e.target.value)}
                >
                  {ARTWORKS.map((art) => (
                    <option key={art.id} value={art.id}>
                      {art.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="wall-2col">
                <label>
                  <span className="field-label">Medida</span>
                  <select
                    className="select-field"
                    value={currentSize.id}
                    onChange={(e) => handleSizeChange(e.target.value)}
                  >
                    {currentArtwork.sizes.map((sz) => (
                      <option key={sz.id} value={sz.id}>
                        {sz.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="field-label">Passepartout</span>
                  <select
                    className="select-field"
                    value={matOverrideCm}
                    onChange={(e) => setMatOverrideCm(Number(e.target.value))}
                  >
                    {MAT_OPTIONS_CM.map((cm) => (
                      <option key={cm} value={cm}>
                        {cm === 0 ? 'Sin margen' : `${cm} cm`}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <span className="field-label">Madera del marco</span>
                <div className="swatch-row" role="group" aria-label="Elegir madera del marco">
                  {FRAME_OPTIONS.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      className="swatch-btn"
                      aria-pressed={selectedFrameId === fr.id}
                      onClick={() => setSelectedFrameId(fr.id)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ backgroundColor: fr.swatchHex }}
                      />
                      <span>
                        {fr.id === 'petiribi'
                          ? 'Petiribí'
                          : fr.id === 'roble'
                          ? 'Roble'
                          : 'Negro Mate'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Escala, sombra de caja 3 cm y luz ambiente */}
            <div className="wall-card-group">
              <div>
                <div className="wall-summary-strip">
                  <label htmlFor="wall-width-slider" className="field-label" style={{ marginBottom: 0 }}>
                    Ancho visible de pared
                  </label>
                  <span className="spec-mono" style={{ color: 'var(--ink-primary)' }}>
                    {wallWidthCm} cm
                  </span>
                </div>
                <input
                  id="wall-width-slider"
                  type="range"
                  min={160}
                  max={560}
                  step={5}
                  value={wallWidthCm}
                  className="range-control"
                  onChange={(e) => {
                    setWallWidthCm(Number(e.target.value));
                    setIsCalibratedByRuler(false);
                  }}
                />
              </div>

              <div className="wall-2col">
                <div>
                  <span className="field-label">Sombra caja 3 cm</span>
                  <div className="swatch-row" role="group" aria-label="Dirección de luz">
                    {LIGHT_DIRECTIONS.map((dir) => (
                      <button
                        key={dir.id}
                        type="button"
                        className="swatch-btn"
                        style={{ paddingInline: '6px' }}
                        aria-pressed={lightDirection === dir.id}
                        onClick={() => setLightDirection(dir.id)}
                      >
                        {dir.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="wall-summary-strip">
                    <label htmlFor="wall-light-slider" className="field-label" style={{ marginBottom: 0 }}>
                      Luz ambiente
                    </label>
                    <span className="spec-mono">
                      {Math.round(ambientBrightness * 100)}%
                    </span>
                  </div>
                  <input
                    id="wall-light-slider"
                    type="range"
                    min={0.78}
                    max={1.12}
                    step={0.02}
                    value={ambientBrightness}
                    className="range-control"
                    onChange={(e) =>
                      setAmbientBrightness(Number(e.target.value))
                    }
                  />
                </div>
              </div>
            </div>

            {/* 4. Conversión directa: exportar montaje a WhatsApp o comprar */}
            <div className="wall-card-group">
              <div className="wall-summary-strip">
                <div>
                  <div className="spec-mono">
                    {currentSize.label} · {currentFrame.shortLabel} ·{' '}
                    {currentGlass.shortLabel}
                  </div>
                  <div className="spec-mono">
                    Exterior: {formatCm(footprint.totalSpanWidthCm)} ×{' '}
                    {formatCm(footprint.unitExtHeightCm)} cm
                  </div>
                </div>
                <div className="quoter-value-mono">{formatArs(livePrice)}</div>
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                disabled={exporting}
                onClick={handleExportAndWhatsApp}
              >
                <span>
                  {exporting
                    ? 'Generando montaje JPG...'
                    : 'Descargar y enviar montaje por WhatsApp'}
                </span>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M3 17 17 3M4 3h13v13" />
                </svg>
              </button>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="text-link"
                  onClick={() =>
                    onAddToCart({
                      artwork: currentArtwork,
                      size: currentSize,
                      frameId: selectedFrameId,
                      glassId,
                      passepartoutCm: matOverrideCm,
                      unitPriceArs: livePrice,
                    })
                  }
                >
                  Agregar al carrito
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => onOpenArtworkDetail(currentArtwork)}
                >
                  Ver ficha completa
                </button>
              </div>
            </div>

            {/* 5. Respaldo humano del taller */}
            <div className="wall-assist-box">
              <h3>¿Querés que lo haga nuestro equipo?</h3>
              <p className="body-copy">
                Mandanos tu foto por WhatsApp y en el día te devolvemos 2
                propuestas a escala con luz y perspectiva real.
              </p>
              <a
                href={buildWhatsAppUrl(buildSpecWhatsAppText(false))}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                onClick={() =>
                  trackEvent('ContactWhatsApp', {
                    source: 'wall_concierge',
                    artwork: currentArtwork.id,
                  })
                }
              >
                <span>Pedir 2 fotomontajes sin cargo</span>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M3 17 17 3M4 3h13v13" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
