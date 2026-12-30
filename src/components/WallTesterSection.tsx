import React, { useEffect, useRef, useState } from 'react';
import {
  ARTWORKS,
  Artwork,
  FRAME_OPTIONS,
  FrameOptionId,
  buildWhatsAppUrl,
  calculateArtworkPrice,
  calculateWallFootprint,
  formatArs,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';
import { ConfiguredCartItem } from './ArtworkDetailModal';

interface WallTesterSectionProps {
  presetSelection: {
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
  } | null;
  onAddToCart: (item: ConfiguredCartItem) => void;
}

const WALL_WIDTH_REFS = [
  { label: 'Pared chica (240 cm)', cm: 240 },
  { label: 'Living estándar (340 cm)', cm: 340 },
  { label: 'Paño amplio (450 cm)', cm: 450 },
];

export const WallTesterSection: React.FC<WallTesterSectionProps> = ({
  presetSelection,
  onAddToCart,
}) => {
  const [selectedArtworkId, setSelectedArtworkId] = useState<string>(
    ARTWORKS[0].id
  );
  const [selectedSizeId, setSelectedSizeId] = useState<string>(
    ARTWORKS[0].defaultSizeId
  );
  const [selectedFrameId, setSelectedFrameId] =
    useState<FrameOptionId>('petiribi');
  const [uploadedWallUrl, setUploadedWallUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [wallRefWidthCm, setWallRefWidthCm] = useState<number>(340);
  const [pxPerCm, setPxPerCm] = useState<number>(1.85);
  const [positionPct, setPositionPct] = useState<{ x: number; y: number }>({
    x: 50,
    y: 44,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startClientX: number;
    startClientY: number;
    startPctX: number;
    startPctY: number;
  }>({
    dragging: false,
    startClientX: 0,
    startClientY: 0,
    startPctX: 50,
    startPctY: 44,
  });

  useEffect(() => {
    if (presetSelection) {
      setSelectedArtworkId(presetSelection.artworkId);
      setSelectedSizeId(presetSelection.sizeId);
      setSelectedFrameId(presetSelection.frameId);
    }
  }, [presetSelection]);

  useEffect(() => {
    return () => {
      if (uploadedWallUrl) {
        URL.revokeObjectURL(uploadedWallUrl);
      }
    };
  }, [uploadedWallUrl]);

  // Calibra pxPerCm en base al ancho del contenedor y el ancho físico estimado de la pared en la foto
  const calibrateToWallCm = (targetWallCm: number) => {
    setWallRefWidthCm(targetWallCm);
    const stageWidth = stageRef.current?.getBoundingClientRect().width ?? 640;
    const computed = Math.min(
      3.1,
      Math.max(0.85, Math.round((stageWidth / targetWallCm) * 100) / 100)
    );
    setPxPerCm(computed);
  };

  const currentArtwork: Artwork =
    ARTWORKS.find((a) => a.id === selectedArtworkId) ?? ARTWORKS[0];
  const currentSize =
    currentArtwork.sizes.find((s) => s.id === selectedSizeId) ??
    currentArtwork.sizes[0];
  const currentFrame =
    FRAME_OPTIONS.find((f) => f.id === selectedFrameId) ?? FRAME_OPTIONS[0];
  const footprint = calculateWallFootprint(currentSize);
  const livePrice = calculateArtworkPrice(
    currentSize,
    selectedFrameId,
    currentArtwork.defaultGlassId
  );

  const handleArtworkChange = (newId: string) => {
    const found = ARTWORKS.find((a) => a.id === newId) ?? ARTWORKS[0];
    setSelectedArtworkId(found.id);
    setSelectedSizeId(found.defaultSizeId);
    setSelectedFrameId(found.defaultFrameId);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (
      /\.heic$|\.heif$/i.test(file.name) ||
      file.type === 'image/heic' ||
      file.type === 'image/heif'
    ) {
      setUploadError(
        'Los archivos .HEIC de iPhone no pueden previsualizarse directo en algunos navegadores. Elegí una foto JPG/PNG o envianos esta misma foto por WhatsApp.'
      );
      return;
    }
    const nextUrl = URL.createObjectURL(file);
    setUploadedWallUrl(nextUrl);
    setPositionPct({ x: 50, y: 44 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    document.body.style.userSelect = 'none';
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPctX: positionPct.x,
      startPctY: positionPct.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const deltaPctX =
      ((e.clientX - dragStateRef.current.startClientX) / rect.width) * 100;
    const deltaPctY =
      ((e.clientY - dragStateRef.current.startClientY) / rect.height) * 100;

    setPositionPct({
      x: Math.min(88, Math.max(12, dragStateRef.current.startPctX + deltaPctX)),
      y: Math.min(85, Math.max(15, dragStateRef.current.startPctY + deltaPctY)),
    });
  };

  const stopDragging = (e: React.PointerEvent<HTMLDivElement>) => {
    document.body.style.userSelect = '';
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if pointer already released
      }
    }
  };

  const handleKeyboardMove = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 8 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPositionPct((prev) => ({ ...prev, x: Math.max(12, prev.x - step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPositionPct((prev) => ({ ...prev, x: Math.min(88, prev.x + step) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPositionPct((prev) => ({ ...prev, y: Math.max(15, prev.y - step) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPositionPct((prev) => ({ ...prev, y: Math.min(85, prev.y + step) }));
    }
  };

  const whatsAppMontageMsg = [
    'Hola Henris Gallery, quiero recibir las 2 propuestas de fotomontaje a escala con luz y perspectiva real:',
    `• Obra de referencia: ${currentArtwork.title} (${currentSize.label})`,
    `• Marco: ${currentFrame.label}`,
    'Adjunto foto de mi pared y la medida del mueble/paño.',
  ].join('\n');

  return (
    <section
      id="probalo-en-tu-pared"
      className="wall-tester-section"
      aria-label="Probador interactivo de obra en tu pared"
    >
      <div className="gallery-container">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            maxWidth: '720px',
          }}
        >
          <h2 className="title-serif-lg">Probalo sobre tu propia pared.</h2>
          <p className="body-copy">
            Subí una foto frontal de tu ambiente para ubicar y calibrar la
            escala de cada serie cambiando tamaño y madera en vivo. La imagen se
            procesa únicamente en tu dispositivo, sin enviarse a servidores.
          </p>
        </div>

        <div className="wall-tester-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div ref={stageRef} className="wall-stage">
              {uploadedWallUrl ? (
                <img
                  src={uploadedWallUrl}
                  alt="Foto subida de tu pared"
                  className="wall-stage-bg"
                  onError={() => {
                    setUploadedWallUrl(null);
                    setUploadError(
                      'No pudimos leer ese archivo de imagen en el navegador. Probá con una foto JPG o PNG, o envianosla por WhatsApp.'
                    );
                  }}
                />
              ) : (
                <div className="wall-default-backdrop">
                  <div
                    style={{
                      position: 'absolute',
                      top: '16px',
                      left: '16px',
                      right: '16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <span className="spec-mono" style={{ color: 'var(--ink-primary)' }}>
                      Muro de ensayo (340 cm de ancho)
                    </span>
                    <span className="spec-mono">
                      Arrastrá la obra o usá las flechas del teclado
                    </span>
                  </div>
                  <div
                    style={{
                      alignSelf: 'center',
                      width: '54%',
                      height: '13%',
                      border: '1px solid #C8C1B4',
                      borderBottom: 0,
                      backgroundColor: '#DFD9CE',
                    }}
                  />
                  <div className="wall-default-baseboard" />
                </div>
              )}

              <div
                className="wall-draggable-piece"
                style={{
                  left: `${positionPct.x}%`,
                  top: `${positionPct.y}%`,
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={stopDragging}
                onPointerCancel={stopDragging}
                onKeyDown={handleKeyboardMove}
                role="group"
                aria-label={`Obra ubicable ${currentArtwork.title} (${footprint.totalSpanWidthCm} por ${footprint.unitExtHeightCm} cm). Posición horizontal ${Math.round(
                  positionPct.x
                )}%, vertical ${Math.round(
                  positionPct.y
                )}%. Usá las flechas del teclado para moverla.`}
                tabIndex={0}
              >
                <FramedArtworkPreview
                  artwork={currentArtwork}
                  size={currentSize}
                  frameId={selectedFrameId}
                  pxPerCm={pxPerCm}
                />
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: '12px',
                  bottom: '12px',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-hairline)',
                  padding: '6px 10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                }}
              >
                {currentArtwork.title} · {footprint.totalSpanWidthCm} ×{' '}
                {footprint.unitExtHeightCm} cm ext.
              </div>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="spec-mono"
                style={{
                  padding: '10px 14px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--ink-primary)',
                  color: 'var(--ink-primary)',
                }}
              >
                {uploadError}
              </div>
            )}

            <div className="concierge-callout">
              <span
                className="eyebrow-mono"
                style={{ color: 'var(--accent-oak-ink)' }}
              >
                MONTAJE CURATORIAL SIN CARGO
              </span>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.35rem',
                  lineHeight: 1.25,
                  margin: 0,
                  color: 'var(--ink-primary)',
                }}
              >
                “¿Querés que lo hagamos nosotros con luz y perspectiva real?
                Mandanos tu foto por WhatsApp y en el día te devolvemos 2
                propuestas a escala.”
              </p>
              <div>
                <a
                  href={buildWhatsAppUrl(whatsAppMontageMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Enviar mi pared por WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="wall-controls-panel">
            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">Fotografía de tu ambiente</span>
              <label
                htmlFor="wall-photo-upload"
                className="btn-secondary"
                style={{ cursor: 'pointer', width: '100%' }}
              >
                {uploadedWallUrl
                  ? 'Cambiar foto de pared'
                  : 'Subir foto de mi pared'}
              </label>
              <input
                id="wall-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              {uploadedWallUrl && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setUploadedWallUrl(null);
                    setUploadError(null);
                  }}
                >
                  Volver al muro de ensayo
                </button>
              )}
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <label htmlFor="wall-artwork-select" className="field-label">
                Serie fotográfica
              </label>
              <select
                id="wall-artwork-select"
                className="input-architectural"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '15px' }}
                value={currentArtwork.id}
                onChange={(e) => handleArtworkChange(e.target.value)}
              >
                {ARTWORKS.map((art) => (
                  <option key={art.id} value={art.id}>
                    {art.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">Medida de la obra</span>
              <div className="option-grid-2">
                {currentArtwork.sizes.map((sz) => {
                  const isSelected = sz.id === currentSize.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedSizeId(sz.id)}
                    >
                      <span className="option-tile-title">{sz.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">Madera del marco</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {FRAME_OPTIONS.map((fr) => {
                  const isSelected = fr.id === selectedFrameId;
                  return (
                    <button
                      key={fr.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedFrameId(fr.id)}
                    >
                      <span className="option-tile-title swatch-inline">
                        <span
                          className="wood-dot"
                          style={{ backgroundColor: fr.swatchHex }}
                        />
                        {fr.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <label htmlFor="wall-scale-range" className="field-label">
                  Calibración de ancho de pared
                </label>
                <span className="spec-mono" style={{ color: 'var(--ink-primary)' }}>
                  ~{wallRefWidthCm} cm visibles
                </span>
              </div>

              <div
                style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}
                role="group"
                aria-label="Ancho aproximado de pared visible en la foto"
              >
                {WALL_WIDTH_REFS.map((refItem) => {
                  const active = wallRefWidthCm === refItem.cm;
                  return (
                    <button
                      key={refItem.cm}
                      type="button"
                      aria-pressed={active}
                      className={`preset-chip ${active ? 'is-selected' : ''}`}
                      onClick={() => calibrateToWallCm(refItem.cm)}
                    >
                      {refItem.cm} cm
                    </button>
                  );
                })}
              </div>

              <input
                id="wall-scale-range"
                type="range"
                min={0.85}
                max={3.1}
                step={0.05}
                value={pxPerCm}
                onChange={(e) => {
                  const nextPx = Number(e.target.value);
                  setPxPerCm(nextPx);
                  const stageWidth =
                    stageRef.current?.getBoundingClientRect().width ?? 640;
                  setWallRefWidthCm(
                    Math.round(stageWidth / Math.max(0.85, nextPx) / 5) * 5
                  );
                }}
                className="range-slider"
              />
              <span className="spec-mono">
                Elegí cuánto ancho de pared abarca tu foto (o ajustá el control)
                para mantener la escala real entre medidas.
              </span>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-hairline)',
                paddingTop: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={() =>
                  onAddToCart({
                    artwork: currentArtwork,
                    size: currentSize,
                    frameId: selectedFrameId,
                    glassId: currentArtwork.defaultGlassId,
                    unitPriceArs: livePrice,
                  })
                }
              >
                Agregar al carrito — {formatArs(livePrice)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
