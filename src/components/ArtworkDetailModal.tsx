import React, { useEffect, useState } from 'react';
import {
  Artwork,
  FRAME_OPTIONS,
  FURNITURE_PRESETS,
  FrameOptionId,
  FurniturePresetId,
  GLASS_OPTIONS,
  GlassOptionId,
  PRODUCTION_LEAD_TIME,
  SizeVariant,
  buildWhatsAppUrl,
  calculateArtworkPrice,
  calculateWallFootprint,
  formatArs,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';

export interface ConfiguredCartItem {
  artwork: Artwork;
  size: SizeVariant;
  frameId: FrameOptionId;
  glassId: GlassOptionId;
  unitPriceArs: number;
}

interface ArtworkDetailModalProps {
  artwork: Artwork | null;
  onClose: () => void;
  onAddToCart: (item: ConfiguredCartItem) => void;
  onLoadInWallTester: (
    artwork: Artwork,
    sizeId: string,
    frameId: FrameOptionId
  ) => void;
}

type ViewTab = 'ambiente' | 'detalle' | 'frontal';

export const ArtworkDetailModal: React.FC<ArtworkDetailModalProps> = ({
  artwork,
  onClose,
  onAddToCart,
  onLoadInWallTester,
}) => {
  const [activeView, setActiveView] = useState<ViewTab>('ambiente');
  const [sizeId, setSizeId] = useState<string>('');
  const [frameId, setFrameId] = useState<FrameOptionId>('petiribi');
  const [glassId, setGlassId] = useState<GlassOptionId>('float');
  const [furnitureId, setFurnitureId] = useState<FurniturePresetId>('sofa');

  useEffect(() => {
    if (artwork) {
      setActiveView('ambiente');
      setSizeId(artwork.defaultSizeId);
      setFrameId(artwork.defaultFrameId);
      setGlassId(artwork.defaultGlassId);
      setFurnitureId(
        artwork.sizes.find((s) => s.id === artwork.defaultSizeId)?.panels &&
          (artwork.sizes.find((s) => s.id === artwork.defaultSizeId)?.panels ?? 1) > 1
          ? 'sofa'
          : 'consola'
      );
    }
  }, [artwork]);

  useEffect(() => {
    if (!artwork) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [artwork, onClose]);

  if (!artwork) return null;

  const selectedSize =
    artwork.sizes.find((s) => s.id === sizeId) ?? artwork.sizes[0];
  const selectedFrame =
    FRAME_OPTIONS.find((f) => f.id === frameId) ?? FRAME_OPTIONS[0];
  const selectedGlass =
    GLASS_OPTIONS.find((g) => g.id === glassId) ?? GLASS_OPTIONS[0];
  const selectedFurniture =
    FURNITURE_PRESETS.find((f) => f.id === furnitureId) ?? FURNITURE_PRESETS[0];

  const livePrice = calculateArtworkPrice(selectedSize, frameId, glassId);
  const footprint = calculateWallFootprint(selectedSize);

  const coveragePct = Math.round(
    (footprint.totalSpanWidthCm / selectedFurniture.widthCm) * 100
  );

  let proportionDiagnosis = '';
  if (coveragePct >= 55 && coveragePct <= 78) {
    proportionDiagnosis = `Cubre el ${coveragePct}% del ancho del mueble — proporción ideal de galería (rango curatorial 55%–78%).`;
  } else if (coveragePct < 55) {
    proportionDiagnosis = `Cubre el ${coveragePct}% del ancho del mueble — composición contenida con amplio aire lateral; si buscás mayor presencia sobre este mueble, probá una medida superior.`;
  } else if (coveragePct <= 95) {
    proportionDiagnosis = `Cubre el ${coveragePct}% del ancho del mueble — presencia arquitectónica protagonista de borde a borde.`;
  } else {
    proportionDiagnosis = `Abarca el ${coveragePct}% respecto del mueble (${footprint.totalSpanWidthCm} cm vs ${selectedFurniture.widthCm} cm) — recomendamos ubicarla sobre un mueble más ancho o en paño de pared libre.`;
  }

  const whatsAppWallMessage = [
    'Hola Henris Gallery, quiero probar esta obra a escala en mi pared:',
    `• Obra: ${artwork.title} (${artwork.code})`,
    `• Medida seleccionada: ${selectedSize.label} (ancho total ${footprint.totalSpanWidthCm} cm)`,
    `• Marco: ${selectedFrame.label}`,
    `• Vidrio: ${selectedGlass.label}`,
    'Les envío a continuación una foto frontal de mi pared con la medida de referencia.',
  ].join('\n');

  const detailImageSrc =
    frameId === 'negro'
      ? artwork.images.detalleNegro
      : artwork.images.detalleMadera;

  // Escala para la vista 03. Frontal técnica (cabe cómoda tanto 50x70 como tríptico 180cm)
  const maxDimCm = Math.max(
    footprint.totalSpanWidthCm,
    footprint.unitExtHeightCm * 1.25
  );
  const technicalPxPerCm = Math.min(3.1, Math.max(1.45, 290 / maxDimCm));

  // Coordenadas matemáticas en cm para el Selector Visual de Proporción (pared de 290 cm × 276 cm, altura real de techo 2,75 m)
  const wallWidthCm = 290;
  const wallHeightCm = 276;
  const centerX = wallWidthCm / 2;
  const floorY = 250;
  const furnW = selectedFurniture.widthCm;
  const furnH = selectedFurniture.heightCm;
  const furnX = centerX - furnW / 2;
  const furnTopY = floorY - furnH;

  // Altura de colgado real: 20 cm libres sobre respaldo del mueble
  const clearanceCm = 20;
  const artBottomY = furnTopY - clearanceCm;
  const artH = footprint.unitExtHeightCm;
  const artTopY = Math.max(14, artBottomY - artH);
  const artSpanW = footprint.totalSpanWidthCm;
  const artStartX = centerX - artSpanW / 2;

  const frameStrokeHex =
    frameId === 'petiribi'
      ? '#7B5B3E'
      : frameId === 'roble'
      ? '#A68967'
      : '#161614';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-artwork-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="artwork-modal">
        <div className="modal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="eyebrow-mono">{artwork.code}</span>
            <span className="spec-mono" style={{ fontSize: '11px' }}>
              {artwork.paperSpec}
            </span>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
          >
            Cerrar [ESC]
          </button>
        </div>

        <div className="modal-body-grid">
          {/* Columna izquierda: Trío obligatorio de vistas + Selector Visual de Proporción */}
          <div className="modal-gallery-col">
            <div
              className="view-selector-tabs"
              role="tablist"
              aria-label="Vistas de la obra"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'ambiente'}
                className={`view-tab-btn ${
                  activeView === 'ambiente' ? 'is-active' : ''
                }`}
                onClick={() => setActiveView('ambiente')}
              >
                01. En ambiente
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'detalle'}
                className={`view-tab-btn ${
                  activeView === 'detalle' ? 'is-active' : ''
                }`}
                onClick={() => setActiveView('detalle')}
              >
                02. Detalle de oficio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'frontal'}
                className={`view-tab-btn ${
                  activeView === 'frontal' ? 'is-active' : ''
                }`}
                onClick={() => setActiveView('frontal')}
              >
                03. Frontal técnica
              </button>
            </div>

            <div className="modal-viewport">
              {activeView === 'ambiente' && (
                <img
                  src={artwork.images.ambiente}
                  alt={`${artwork.title} en ambiente real con luz natural`}
                />
              )}

              {activeView === 'detalle' && (
                <>
                  <img
                    src={detailImageSrc}
                    alt={`Detalle constructivo a 45 grados — ${selectedFrame.label}`}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: '12px',
                      bottom: '12px',
                      right: '12px',
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-hairline)',
                      padding: '8px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                    }}
                  >
                    ENCASTRE A 45° · {selectedFrame.label.toUpperCase()} · BISEL
                    ALGODÓN pH NEUTRO
                  </div>
                </>
              )}

              {activeView === 'frontal' && (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: '24px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'var(--bg-primary)',
                  }}
                >
                  <FramedArtworkPreview
                    artwork={artwork}
                    size={selectedSize}
                    frameId={frameId}
                    pxPerCm={technicalPxPerCm}
                    showTechnicalCotas
                  />
                </div>
              )}
            </div>

            {/* 3. Selector Visual de Proporción (Escala matemática real 1:1 en cm) */}
            <div className="proportion-box">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '8px',
                }}
              >
                <span className="eyebrow-mono" style={{ color: 'var(--ink-primary)' }}>
                  SELECTOR VISUAL DE PROPORCIÓN (ESCALA MATEMÁTICA)
                </span>
                <span className="spec-mono" style={{ fontSize: '11px' }}>
                  {footprint.totalSpanWidthCm} × {footprint.unitExtHeightCm} cm
                </span>
              </div>

              <div className="furniture-tabs" role="group" aria-label="Mueble de referencia">
                {FURNITURE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`furniture-tab ${
                      furnitureId === preset.id ? 'is-active' : ''
                    }`}
                    onClick={() => setFurnitureId(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-hairline)',
                  padding: '8px',
                }}
              >
                <svg
                  viewBox={`0 0 ${wallWidthCm} ${wallHeightCm}`}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                  role="img"
                  aria-label={`Diagrama a escala: obra de ${footprint.totalSpanWidthCm} cm sobre ${selectedFurniture.label}`}
                >
                  {/* Línea de piso arquitectónica */}
                  <line
                    x1="12"
                    y1={floorY}
                    x2={wallWidthCm - 12}
                    y2={floorY}
                    stroke="#CFC9BE"
                    strokeWidth="1"
                  />

                  {/* Cota superior de ancho total de la obra */}
                  <line
                    x1={artStartX}
                    y1={Math.max(8, artTopY - 8)}
                    x2={artStartX + artSpanW}
                    y2={Math.max(8, artTopY - 8)}
                    stroke="#161614"
                    strokeWidth="0.8"
                  />
                  <line
                    x1={artStartX}
                    y1={Math.max(5, artTopY - 11)}
                    x2={artStartX}
                    y2={Math.max(11, artTopY - 5)}
                    stroke="#161614"
                    strokeWidth="0.8"
                  />
                  <line
                    x1={artStartX + artSpanW}
                    y1={Math.max(5, artTopY - 11)}
                    x2={artStartX + artSpanW}
                    y2={Math.max(11, artTopY - 5)}
                    stroke="#161614"
                    strokeWidth="0.8"
                  />
                  <text
                    x={centerX}
                    y={Math.max(6, artTopY - 11)}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#161614"
                  >
                    {footprint.totalSpanWidthCm} cm
                  </text>

                  {/* Render matemático de los paneles del cuadro */}
                  {Array.from({ length: selectedSize.panels }, (_, idx) => {
                    const panelX =
                      artStartX +
                      idx * (footprint.unitExtWidthCm + selectedSize.gapCm);
                    const matInset = Math.min(
                      footprint.unitExtWidthCm * 0.18,
                      selectedSize.passepartoutCm
                    );
                    return (
                      <g key={idx}>
                        <rect
                          x={panelX}
                          y={artTopY}
                          width={footprint.unitExtWidthCm}
                          height={artH}
                          fill="#F2EFE9"
                          stroke={frameStrokeHex}
                          strokeWidth="2.4"
                        />
                        <rect
                          x={panelX + matInset + 1.5}
                          y={artTopY + matInset + 1.5}
                          width={Math.max(
                            4,
                            footprint.unitExtWidthCm - (matInset + 1.5) * 2
                          )}
                          height={Math.max(4, artH - (matInset + 1.5) * 2)}
                          fill="#CDC7BC"
                          stroke="#B7B0A4"
                          strokeWidth="0.6"
                        />
                      </g>
                    );
                  })}

                  {/* Dibujo arquitectónico en elevación del mueble seleccionado */}
                  {furnitureId === 'sofa' && (
                    <g stroke="#5A5750" strokeWidth="1" fill="#ECE8E1">
                      {/* Base y brazos sillón 220 cm */}
                      <rect
                        x={furnX}
                        y={furnTopY + 14}
                        width={furnW}
                        height={furnH - 14}
                      />
                      {/* Respaldo */}
                      <rect
                        x={furnX + 12}
                        y={furnTopY}
                        width={furnW - 24}
                        height={34}
                      />
                      {/* Apoyabrazos */}
                      <rect
                        x={furnX}
                        y={furnTopY + 14}
                        width={14}
                        height={furnH - 18}
                      />
                      <rect
                        x={furnX + furnW - 14}
                        y={furnTopY + 14}
                        width={14}
                        height={furnH - 18}
                      />
                      {/* División 3 almohadones */}
                      <line
                        x1={furnX + 14 + (furnW - 28) / 3}
                        y1={furnTopY}
                        x2={furnX + 14 + (furnW - 28) / 3}
                        y2={floorY - 12}
                      />
                      <line
                        x1={furnX + 14 + ((furnW - 28) * 2) / 3}
                        y1={furnTopY}
                        x2={furnX + 14 + ((furnW - 28) * 2) / 3}
                        y2={floorY - 12}
                      />
                      <line
                        x1={furnX + 14}
                        y1={furnTopY + 34}
                        x2={furnX + furnW - 14}
                        y2={furnTopY + 34}
                      />
                    </g>
                  )}

                  {furnitureId === 'queen' && (
                    <g stroke="#5A5750" strokeWidth="1" fill="#ECE8E1">
                      {/* Respaldo cama Queen 160 cm */}
                      <rect
                        x={furnX}
                        y={furnTopY}
                        width={furnW}
                        height={furnH - 6}
                      />
                      {/* Almohadas */}
                      <rect
                        x={furnX + 14}
                        y={furnTopY + 26}
                        width={furnW / 2 - 20}
                        height={18}
                        fill="#F6F4F0"
                      />
                      <rect
                        x={centerX + 6}
                        y={furnTopY + 26}
                        width={furnW / 2 - 20}
                        height={18}
                        fill="#F6F4F0"
                      />
                      {/* Colchón y base */}
                      <rect
                        x={furnX}
                        y={furnTopY + 42}
                        width={furnW}
                        height={furnH - 48}
                      />
                    </g>
                  )}

                  {furnitureId === 'consola' && (
                    <g stroke="#5A5750" strokeWidth="1" fill="#ECE8E1">
                      {/* Tapa consola 140 cm */}
                      <rect
                        x={furnX}
                        y={furnTopY}
                        width={furnW}
                        height={8}
                      />
                      {/* Patas esbeltas */}
                      <rect
                        x={furnX + 6}
                        y={furnTopY + 8}
                        width={6}
                        height={furnH - 8}
                      />
                      <rect
                        x={furnX + furnW - 12}
                        y={furnTopY + 8}
                        width={6}
                        height={furnH - 8}
                      />
                      {/* Vasija cerámica minimalista de escala */}
                      <rect
                        x={furnX + 22}
                        y={furnTopY - 18}
                        width={16}
                        height={18}
                        fill="#E2DDD5"
                      />
                    </g>
                  )}

                  {/* Cota inferior del mueble */}
                  <line
                    x1={furnX}
                    y1={floorY + 9}
                    x2={furnX + furnW}
                    y2={floorY + 9}
                    stroke="#5A5750"
                    strokeWidth="0.8"
                  />
                  <text
                    x={centerX}
                    y={floorY + 19}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#5A5750"
                  >
                    Referencia: {selectedFurniture.widthCm} cm
                  </text>
                </svg>
              </div>

              <p
                className="spec-mono"
                style={{
                  margin: 0,
                  color: 'var(--ink-primary)',
                  fontSize: '11.5px',
                  lineHeight: 1.45,
                }}
              >
                {proportionDiagnosis}
              </p>
            </div>
          </div>

          {/* Columna derecha: Configurador en tiempo real + Doble CTA */}
          <div className="modal-config-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="eyebrow-mono">{artwork.seriesNote}</span>
              <h2 id="modal-artwork-title" className="title-serif-lg">
                {artwork.title}
              </h2>
              <p className="body-copy">{artwork.curatorialDescription}</p>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-hairline)',
                borderBottom: '1px solid var(--border-hairline)',
                padding: '16px 0',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '24px',
                    fontWeight: 500,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {formatArs(livePrice)}
                </div>
                <div className="spec-mono" style={{ fontSize: '11.5px' }}>
                  Plazo de producción: {PRODUCTION_LEAD_TIME}
                </div>
              </div>
              <div className="spec-mono" style={{ textAlign: 'right', fontSize: '11px' }}>
                3 cuotas sin interés
                <br />
                10% transferencia directa
              </div>
            </div>

            {/* Selector 1: Medidas */}
            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">01 · Medida de edición</span>
              <div className="option-grid-2">
                {artwork.sizes.map((size) => {
                  const isSelected = size.id === selectedSize.id;
                  const fp = calculateWallFootprint(size);
                  return (
                    <button
                      key={size.id}
                      type="button"
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSizeId(size.id)}
                    >
                      <span className="option-tile-title">{size.label}</span>
                      <span className="option-tile-sub">
                        Exterior total: {fp.totalSpanWidthCm} × {fp.unitExtHeightCm} cm
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector 2: Marco de madera maciza */}
            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">02 · Marco de taller</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {FRAME_OPTIONS.map((frame) => {
                  const isSelected = frame.id === frameId;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setFrameId(frame.id)}
                    >
                      <span className="option-tile-title swatch-inline">
                        <span
                          className="wood-dot"
                          style={{ backgroundColor: frame.swatchHex }}
                        />
                        {frame.label}
                      </span>
                      <span className="option-tile-sub">{frame.profileSpec}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selector 3: Vidrio */}
            <div className="field-group" style={{ marginBottom: 0 }}>
              <span className="field-label">03 · Acristalado</span>
              <div className="option-grid-2">
                {GLASS_OPTIONS.map((glass) => {
                  const isSelected = glass.id === glassId;
                  return (
                    <button
                      key={glass.id}
                      type="button"
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setGlassId(glass.id)}
                    >
                      <span className="option-tile-title">{glass.label}</span>
                      <span className="option-tile-sub">{glass.spec}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Doble CTA obligatorio + atajo al probador en cliente */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                paddingTop: '8px',
              }}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onAddToCart({
                    artwork,
                    size: selectedSize,
                    frameId,
                    glassId,
                    unitPriceArs: livePrice,
                  })
                }
              >
                Agregar al carrito — {formatArs(livePrice)}
              </button>

              <a
                href={buildWhatsAppUrl(whatsAppWallMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Probalo en tu pared (WhatsApp)
              </a>

              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  onLoadInWallTester(artwork, selectedSize.id, frameId)
                }
              >
                Subir foto de mi pared ahora (Probador interactivo)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
