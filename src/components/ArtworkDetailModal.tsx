import React, { useEffect, useRef, useState } from 'react';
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
  initialConfig?: {
    sizeId?: string;
    frameId?: FrameOptionId;
    glassId?: GlassOptionId;
  };
  onClose: () => void;
  onConfigChange?: (
    artworkId: string,
    sizeId: string,
    frameId: FrameOptionId,
    glassId: GlassOptionId
  ) => void;
  onAddToCart: (item: ConfiguredCartItem) => void;
  onLoadInWallTester: (
    artwork: Artwork,
    sizeId: string,
    frameId: FrameOptionId,
    glassId: GlassOptionId
  ) => void;
}

type ViewTab = 'ambiente' | 'detalle' | 'frontal';

const VIEW_TABS: { id: ViewTab; label: string }[] = [
  { id: 'ambiente', label: '01. En ambiente' },
  { id: 'detalle', label: '02. Detalle de oficio' },
  { id: 'frontal', label: '03. Frontal técnica' },
];

export const ArtworkDetailModal: React.FC<ArtworkDetailModalProps> = ({
  artwork,
  initialConfig,
  onClose,
  onConfigChange,
  onAddToCart,
  onLoadInWallTester,
}) => {
  const [activeView, setActiveView] = useState<ViewTab>('ambiente');
  const [sizeId, setSizeId] = useState<string>('');
  const [frameId, setFrameId] = useState<FrameOptionId>('petiribi');
  const [glassId, setGlassId] = useState<GlassOptionId>('float');
  const [furnitureId, setFurnitureId] = useState<FurniturePresetId>('sofa');

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const proportionRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<ViewTab, HTMLButtonElement | null>>({
    ambiente: null,
    detalle: null,
    frontal: null,
  });

  useEffect(() => {
    if (!artwork) return;
    setActiveView('ambiente');
    const resolvedSizeId =
      initialConfig?.sizeId &&
      artwork.sizes.some((s) => s.id === initialConfig.sizeId)
        ? initialConfig.sizeId
        : artwork.defaultSizeId;
    const resolvedFrameId =
      initialConfig?.frameId &&
      FRAME_OPTIONS.some((f) => f.id === initialConfig.frameId)
        ? initialConfig.frameId
        : artwork.defaultFrameId;
    const resolvedGlassId =
      initialConfig?.glassId &&
      GLASS_OPTIONS.some((g) => g.id === initialConfig.glassId)
        ? initialConfig.glassId
        : artwork.defaultGlassId;

    setSizeId(resolvedSizeId);
    setFrameId(resolvedFrameId);
    setGlassId(resolvedGlassId);

    const defSize =
      artwork.sizes.find((s) => s.id === resolvedSizeId) ?? artwork.sizes[0];
    setFurnitureId(defSize.panels > 1 ? 'sofa' : 'consola');
  }, [artwork, initialConfig]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!artwork || !dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }
    const closeBtn = dialog.querySelector<HTMLElement>('.modal-close-btn');
    closeBtn?.focus();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [artwork]);

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  useEffect(() => {
    if (artwork && sizeId && onConfigChange) {
      onConfigChange(artwork.id, sizeId, frameId, glassId);
    }
  }, [artwork, sizeId, frameId, glassId, onConfigChange]);

  if (!artwork) return null;

  const selectedSize =
    artwork.sizes.find((s) => s.id === sizeId) ?? artwork.sizes[0];
  const selectedFrame =
    FRAME_OPTIONS.find((f) => f.id === frameId) ?? FRAME_OPTIONS[0];
  const defaultFrame =
    FRAME_OPTIONS.find((f) => f.id === artwork.defaultFrameId) ??
    FRAME_OPTIONS[0];
  const selectedGlass =
    GLASS_OPTIONS.find((g) => g.id === glassId) ?? GLASS_OPTIONS[0];
  const selectedFurniture =
    FURNITURE_PRESETS.find((f) => f.id === furnitureId) ?? FURNITURE_PRESETS[0];

  const livePrice = calculateArtworkPrice(selectedSize, frameId, glassId);
  const footprint = calculateWallFootprint(selectedSize);

  const formatDelta = (candidatePrice: number): string => {
    const diff = candidatePrice - livePrice;
    if (diff === 0) return 'Actual';
    const sign = diff > 0 ? '+' : '−';
    return `${sign}${formatArs(Math.abs(diff))}`;
  };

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
      : frameId === 'petiribi'
      ? artwork.images.detallePetiribi
      : artwork.images.detalleRoble;

  const maxDimCm = Math.max(
    footprint.totalSpanWidthCm,
    footprint.unitExtHeightCm * 1.25
  );
  const technicalPxPerCm = Math.min(3.0, Math.max(1.4, 280 / maxDimCm));

  const wallWidthCm = 290;
  const wallHeightCm = 276;
  const centerX = wallWidthCm / 2;
  const floorY = 250;
  const furnW = selectedFurniture.widthCm;
  const furnH = selectedFurniture.heightCm;
  const furnX = centerX - furnW / 2;
  const furnTopY = floorY - furnH;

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

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % VIEW_TABS.length
        : (idx - 1 + VIEW_TABS.length) % VIEW_TABS.length;
    const nextTab = VIEW_TABS[nextIdx];
    setActiveView(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-dialog artwork-dialog"
      aria-labelledby="modal-artwork-title"
      onKeyDown={handleDialogKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="artwork-modal">
        <div className="modal-topbar">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <span className="eyebrow-mono" style={{ color: 'var(--ink-primary)' }}>
              {artwork.code}
            </span>
            <span className="spec-mono">{artwork.paperSpec}</span>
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
          <div className="modal-gallery-col">
            <div
              className="view-selector-tabs"
              role="tablist"
              aria-label="Vistas de la obra"
            >
              {VIEW_TABS.map((tab, idx) => {
                const isActive = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`artwork-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls={`artwork-panel-${tab.id}`}
                    className={`view-tab-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveView(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              id={`artwork-panel-${activeView}`}
              role="tabpanel"
              aria-labelledby={`artwork-tab-${activeView}`}
              className="modal-viewport"
            >
              {activeView === 'ambiente' && (
                <>
                  <img
                    src={artwork.images.ambiente}
                    alt={`${artwork.title} en ambiente real con luz natural`}
                  />
                  {frameId !== artwork.defaultFrameId && (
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
                        fontSize: '12px',
                      }}
                    >
                      Escena fotografiada en {defaultFrame.shortLabel} · Marco
                      seleccionado: {selectedFrame.shortLabel} (ver vistas 02 y 03)
                    </div>
                  )}
                </>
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
                      fontSize: '12px',
                    }}
                  >
                    Encastre a 45° · {selectedFrame.label} · Bisel algodón pH
                    neutro
                  </div>
                </>
              )}

              {activeView === 'frontal' && (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: '20px 16px',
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

            <button
              type="button"
              className="btn-ghost"
              style={{ width: '100%' }}
              onClick={() => {
                const reduce = window.matchMedia(
                  '(prefers-reduced-motion: reduce)'
                ).matches;
                proportionRef.current?.scrollIntoView({
                  behavior: reduce ? 'auto' : 'smooth',
                  block: 'nearest',
                });
              }}
            >
              Escala sobre {selectedFurniture.label}: cubre {coveragePct}% ↓
            </button>

            <div ref={proportionRef} className="proportion-box">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 500 }}>
                  Selector visual de proporción (escala matemática)
                </span>
                <span className="spec-mono">
                  {footprint.totalSpanWidthCm} × {footprint.unitExtHeightCm} cm
                </span>
              </div>

              <div
                className="furniture-tabs"
                role="group"
                aria-label="Mueble de referencia"
              >
                {FURNITURE_PRESETS.map((preset) => {
                  const isActive = furnitureId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`furniture-tab ${isActive ? 'is-active' : ''}`}
                      onClick={() => setFurnitureId(preset.id)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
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
                  <line
                    x1="12"
                    y1={floorY}
                    x2={wallWidthCm - 12}
                    y2={floorY}
                    stroke="#CFC9BE"
                    strokeWidth="1"
                  />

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
                    fontSize="8"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#161614"
                  >
                    {footprint.totalSpanWidthCm} cm
                  </text>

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

                  {furnitureId === 'sofa' && (
                    <g stroke="#5A5750" strokeWidth="1" fill="#ECE8E1">
                      <rect
                        x={furnX}
                        y={furnTopY + 14}
                        width={furnW}
                        height={furnH - 14}
                      />
                      <rect
                        x={furnX + 12}
                        y={furnTopY}
                        width={furnW - 24}
                        height={34}
                      />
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
                      <rect
                        x={furnX}
                        y={furnTopY}
                        width={furnW}
                        height={furnH - 6}
                      />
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
                      <rect
                        x={furnX}
                        y={furnTopY}
                        width={furnW}
                        height={8}
                      />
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
                      <rect
                        x={furnX + 22}
                        y={furnTopY - 18}
                        width={16}
                        height={18}
                        fill="#E2DDD5"
                      />
                    </g>
                  )}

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
                    fontSize="8"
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
                }}
              >
                {proportionDiagnosis}
              </p>
            </div>
          </div>

          <div className="modal-config-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span className="spec-mono">{artwork.seriesNote}</span>
                <h2 id="modal-artwork-title" className="title-serif-lg">
                  {artwork.title}
                </h2>
                <p className="body-copy">{artwork.curatorialDescription}</p>
              </div>

              <div className="field-group" style={{ marginBottom: 0 }}>
                <span className="field-label">Medida de edición</span>
                <div className="option-grid-2">
                  {artwork.sizes.map((size) => {
                    const isSelected = size.id === selectedSize.id;
                    const fp = calculateWallFootprint(size);
                    const candidatePrice = calculateArtworkPrice(
                      size,
                      frameId,
                      glassId
                    );
                    return (
                      <button
                        key={size.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setSizeId(size.id)}
                      >
                        <span className="option-tile-head">
                          <span className="option-tile-title">{size.label}</span>
                          <span className="option-tile-delta">
                            {formatDelta(candidatePrice)}
                          </span>
                        </span>
                        <span className="option-tile-sub">
                          Ext. {fp.totalSpanWidthCm} × {fp.unitExtHeightCm} cm
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="field-group" style={{ marginBottom: 0 }}>
                <span className="field-label">Marco de taller</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {FRAME_OPTIONS.map((frame) => {
                    const isSelected = frame.id === frameId;
                    const candidatePrice = calculateArtworkPrice(
                      selectedSize,
                      frame.id,
                      glassId
                    );
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setFrameId(frame.id)}
                      >
                        <span className="option-tile-head">
                          <span className="option-tile-title swatch-inline">
                            <span
                              className="wood-dot"
                              style={{ backgroundColor: frame.swatchHex }}
                            />
                            {frame.label}
                          </span>
                          <span className="option-tile-delta">
                            {formatDelta(candidatePrice)}
                          </span>
                        </span>
                        <span className="option-tile-sub">{frame.profileSpec}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="field-group" style={{ marginBottom: 0 }}>
                <span className="field-label">Acristalado</span>
                <div className="option-grid-2">
                  {GLASS_OPTIONS.map((glass) => {
                    const isSelected = glass.id === glassId;
                    const candidatePrice = calculateArtworkPrice(
                      selectedSize,
                      frameId,
                      glass.id
                    );
                    return (
                      <button
                        key={glass.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setGlassId(glass.id)}
                      >
                        <span className="option-tile-head">
                          <span className="option-tile-title">{glass.label}</span>
                          <span className="option-tile-delta">
                            {formatDelta(candidatePrice)}
                          </span>
                        </span>
                        <span className="option-tile-sub">{glass.spec}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  onLoadInWallTester(artwork, selectedSize.id, frameId, glassId)
                }
              >
                Subir foto de mi pared en el probador interactivo
              </button>
            </div>

            <div className="modal-sticky-cta">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '22px',
                      fontWeight: 500,
                      color: 'var(--ink-primary)',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatArs(livePrice)}
                  </div>
                  <div className="spec-mono">{PRODUCTION_LEAD_TIME}</div>
                </div>
                <div className="spec-mono" style={{ textAlign: 'right' }}>
                  3 cuotas sin interés · −10% transferencia
                </div>
              </div>

              <div className="option-grid-2">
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
                  Agregar al carrito
                </button>

                <a
                  href={buildWhatsAppUrl(whatsAppWallMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Probalo en tu pared (WhatsApp)
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
};
