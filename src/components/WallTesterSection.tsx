import React, { useEffect, useRef, useState } from 'react';
import {
  ARTWORKS,
  Artwork,
  FRAME_OPTIONS,
  FrameOptionId,
  buildWhatsAppUrl,
  calculateWallFootprint,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';

interface WallTesterSectionProps {
  presetSelection: {
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
  } | null;
}

export const WallTesterSection: React.FC<WallTesterSectionProps> = ({
  presetSelection,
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

  // Limpieza de ObjectURL al cambiar imagen
  useEffect(() => {
    return () => {
      if (uploadedWallUrl) {
        URL.revokeObjectURL(uploadedWallUrl);
      }
    };
  }, [uploadedWallUrl]);

  const currentArtwork: Artwork =
    ARTWORKS.find((a) => a.id === selectedArtworkId) ?? ARTWORKS[0];
  const currentSize =
    currentArtwork.sizes.find((s) => s.id === selectedSizeId) ??
    currentArtwork.sizes[0];
  const currentFrame =
    FRAME_OPTIONS.find((f) => f.id === selectedFrameId) ?? FRAME_OPTIONS[0];
  const footprint = calculateWallFootprint(currentSize);

  const handleArtworkChange = (newId: string) => {
    const found = ARTWORKS.find((a) => a.id === newId) ?? ARTWORKS[0];
    setSelectedArtworkId(found.id);
    setSelectedSizeId(found.defaultSizeId);
    setSelectedFrameId(found.defaultFrameId);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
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
          <span className="eyebrow-mono">
            PREVISUALIZACIÓN EN CLIENTE · PRIVACIDAD 100% LOCAL
          </span>
          <h2 className="title-serif-lg">Probalo sobre tu propia pared.</h2>
          <p className="body-copy">
            Subí una foto frontal de tu ambiente para arrastrar y ajustar la
            escala de cada serie cambiando tamaño y madera en vivo. La imagen se
            procesa únicamente en tu navegador.
          </p>
        </div>

        <div className="wall-tester-grid">
          {/* Lienzo interactivo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div ref={stageRef} className="wall-stage">
              {uploadedWallUrl ? (
                <img
                  src={uploadedWallUrl}
                  alt="Foto subida de tu pared"
                  className="wall-stage-bg"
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
                    <span className="eyebrow-mono">
                      MURO DE REFERENCIA · SUBÍ TU FOTO PARA REEMPLAZARLO
                    </span>
                    <span className="spec-mono" style={{ fontSize: '11px' }}>
                      Arrastrá la obra para ubicarla
                    </span>
                  </div>
                  {/* Banco arquitectónico sutil como referencia espacial inicial */}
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
                onPointerUp={handlePointerUp}
                role="slider"
                aria-label="Obra arrastrable sobre la pared"
                aria-valuetext={`Posición horizontal ${Math.round(
                  positionPct.x
                )}%, vertical ${Math.round(positionPct.y)}%`}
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
                  fontSize: '11px',
                }}
              >
                {currentArtwork.title} · {footprint.totalSpanWidthCm} ×{' '}
                {footprint.unitExtHeightCm} cm ext.
              </div>
            </div>

            {/* Bloque de montaje asistido por el equipo */}
            <div className="concierge-callout">
              <span className="eyebrow-mono" style={{ color: 'var(--accent-oak)' }}>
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

          {/* Controles del probador */}
          <div className="wall-controls-panel">
            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">01 · Fotografía de tu ambiente</span>
              <label
                htmlFor="wall-photo-upload"
                className="btn-primary"
                style={{ cursor: 'pointer', width: '100%' }}
              >
                {uploadedWallUrl ? 'Cambiar foto de pared' : 'Subir foto de mi pared'}
              </label>
              <input
                id="wall-photo-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              {uploadedWallUrl && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setUploadedWallUrl(null)}
                >
                  Volver al muro de ensayo
                </button>
              )}
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <label htmlFor="wall-artwork-select" className="field-label">
                02 · Serie fotográfica
              </label>
              <select
                id="wall-artwork-select"
                className="input-architectural"
                style={{ fontFamily: 'var(--font-sans)', fontSize: '14px' }}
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
              <span className="field-label">03 · Medida de la obra</span>
              <div className="option-grid-2">
                {currentArtwork.sizes.map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    className={`option-tile ${
                      sz.id === currentSize.id ? 'is-selected' : ''
                    }`}
                    onClick={() => setSelectedSizeId(sz.id)}
                  >
                    <span className="option-tile-title">{sz.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">04 · Madera del marco</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {FRAME_OPTIONS.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    className={`option-tile ${
                      fr.id === selectedFrameId ? 'is-selected' : ''
                    }`}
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
                ))}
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
                  05 · Distancia de tu foto (Escala)
                </label>
                <span className="spec-mono" style={{ fontSize: '11px' }}>
                  {Math.round((pxPerCm / 1.85) * 100)}%
                </span>
              </div>
              <input
                id="wall-scale-range"
                type="range"
                min={0.9}
                max={3.1}
                step={0.05}
                value={pxPerCm}
                onChange={(e) => setPxPerCm(Number(e.target.value))}
                className="range-slider"
              />
              <span className="spec-mono" style={{ fontSize: '11px' }}>
                Ajustá este control según cuán cerca o lejos tomaste la foto de
                la pared. Las proporciones entre medidas se mantienen exactas.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
