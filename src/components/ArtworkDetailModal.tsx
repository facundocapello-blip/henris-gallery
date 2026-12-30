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
  formatCm,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';
import { trackEvent } from '../lib/tracking';

export interface ConfiguredCartItem {
  artwork: Artwork;
  size: SizeVariant;
  frameId: FrameOptionId;
  glassId: GlassOptionId;
  passepartoutCm?: number;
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
  { id: 'frontal', label: '03. Vista técnica' },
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
  const tabRefs = useRef<Record<ViewTab, HTMLButtonElement | null>>({
    ambiente: null,
    detalle: null,
    frontal: null,
  });

  useEffect(() => {
    if (!artwork) return;
    setActiveView('ambiente');
    setFurnitureId('sofa');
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

    trackEvent('ViewContent', {
      content_id: artwork.id,
      content_name: artwork.title,
    });
  }, [artwork, initialConfig]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!artwork || !dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }
    const closeBtn = dialog.querySelector<HTMLElement>('.modal-close-btn');
    closeBtn?.focus();

    return () => {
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

  const livePrice = calculateArtworkPrice(
    artwork,
    selectedSize,
    frameId,
    glassId
  );
  const footprint = calculateWallFootprint(selectedSize);
  const coveragePct = Math.round(
    (footprint.totalSpanWidthCm / selectedFurniture.widthCm) * 100
  );

  const proportionHint =
    coveragePct < 55
      ? 'Formato compacto para este mueble'
      : coveragePct <= 80
      ? 'Proporción ideal de galería'
      : coveragePct <= 100
      ? 'Presencia amplia sobre el plano'
      : 'Supera el ancho del mueble de referencia';

  const isCustomConfig =
    selectedSize.id !== artwork.defaultSizeId ||
    frameId !== artwork.defaultFrameId ||
    glassId !== artwork.defaultGlassId;

  const detailImageSrc =
    frameId === 'negro'
      ? artwork.images.detalleNegro
      : frameId === 'petiribi'
      ? artwork.images.detallePetiribi
      : artwork.images.detalleRoble;

  const maxDimCm = Math.max(
    footprint.totalSpanWidthCm,
    footprint.unitExtHeightCm * 1.2
  );
  const technicalPxPerCm = Math.min(2.6, Math.max(1.25, 270 / maxDimCm));

  // Diagrama arquitectónico en cm reales
  const wallW = Math.max(280, footprint.totalSpanWidthCm + 38);
  const furnW = selectedFurniture.widthCm;
  const furnH = selectedFurniture.heightCm;
  const artH = footprint.unitExtHeightCm;
  const artW = footprint.totalSpanWidthCm;
  const clearance = 20;
  const furnY = artH + clearance + 10;
  const svgH = furnY + furnH + 26;
  const furnX = (wallW - furnW) / 2;
  const artStartX = (wallW - artW) / 2;

  const frameStrokeHex = selectedFrame.swatchHex;

  const whatsAppWallMessage = [
    'Hola Henris Gallery, quiero probar esta obra a escala en mi pared:',
    `• Obra: ${artwork.title} (${artwork.code})`,
    `• Medida: ${selectedSize.label} (exterior total ${formatCm(
      footprint.totalSpanWidthCm
    )} × ${formatCm(footprint.unitExtHeightCm)} cm)`,
    `• Marco: ${selectedFrame.label}`,
    `• Vidrio: ${selectedGlass.shortLabel}`,
    `• Valor: ${formatArs(livePrice)}`,
    'Adjunto foto frontal de mi pared y la medida de referencia.',
  ].join('\n');

  const notifyChange = (
    nextSizeId: string,
    nextFrameId: FrameOptionId,
    nextGlassId: GlassOptionId
  ) => {
    onConfigChange?.(artwork.id, nextSizeId, nextFrameId, nextGlassId);
    trackEvent('CustomizeProduct', {
      content_id: artwork.id,
      size: nextSizeId,
      frame: nextFrameId,
      glass: nextGlassId,
    });
  };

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

  const formatDelta = (delta: number) => {
    if (delta === 0) return '';
    return delta > 0
      ? ` (+${formatArs(delta, false)})`
      : ` (−${formatArs(Math.abs(delta), false)})`;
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
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="detail-wrap">
        <div className="dialog-head">
          <span className="eyebrow">
            HENRIS GALLERY / {artwork.indexLabel.toUpperCase()} · {artwork.code}
          </span>
          <button
            type="button"
            className="icon-btn modal-close-btn"
            aria-label="Cerrar ficha de obra"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="m4 4 16 16M4 20 20 4" />
            </svg>
          </button>
        </div>

        <div className="detail-body">
          {/* Columna izquierda: 3 vistas */}
          <div className="detail-visual-col">
            <div
              className="detail-stage"
              role="tabpanel"
              id={`panel-${activeView}`}
              aria-labelledby={`tab-${activeView}`}
            >
              {activeView === 'ambiente' && (
                <img
                  src={artwork.images.ambiente}
                  alt={`${artwork.title} en ambiente real`}
                />
              )}
              {activeView === 'detalle' && (
                <img
                  src={detailImageSrc}
                  className="is-detail-crop"
                  alt={`Detalle a 45° de ${selectedFrame.label}`}
                />
              )}
              {activeView === 'frontal' && (
                <FramedArtworkPreview
                  artwork={artwork}
                  size={selectedSize}
                  frameId={frameId}
                  pxPerCm={technicalPxPerCm}
                  showTechnicalCotas
                />
              )}
            </div>

            <div
              className="detail-tabs"
              role="tablist"
              aria-label="Vistas de la obra"
            >
              {VIEW_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeView === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={activeView === tab.id ? 0 : -1}
                  className="detail-tab-btn"
                  onClick={() => setActiveView(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <p className="spec-mono">
              {activeView === 'ambiente' &&
                'Vista ambiental de referencia de la serie original.'}
              {activeView === 'detalle' &&
                `${selectedFrame.label} · ${selectedFrame.profileSpec}.`}
              {activeView === 'frontal' &&
                `Exterior por pieza: ${formatCm(
                  footprint.unitExtWidthCm
                )} × ${formatCm(footprint.unitExtHeightCm)} cm${
                  selectedSize.panels > 1
                    ? ` · Separación de ${selectedSize.gapCm} cm`
                    : ''
                }.`}
            </p>

            {activeView === 'ambiente' && frameId !== artwork.defaultFrameId && (
              <p className="detail-wood-note" role="status">
                Foto de referencia en {defaultFrame.shortLabel}. Tu selección
                actual es <strong>{selectedFrame.shortLabel}</strong> (ver
                veta y perfil en «02. Detalle» o «03. Vista técnica»).
              </p>
            )}
          </div>

          {/* Columna derecha: configuración compacta + proporción visible arriba del pliegue */}
          <div className="detail-config-col">
            <div>
              <h2 id="modal-artwork-title" className="detail-title">
                {artwork.title}
              </h2>
              <p className="spec-mono" style={{ marginTop: '6px' }}>
                {artwork.paperSpec} · Passepartout {selectedSize.passepartoutCm}{' '}
                cm · {selectedSize.panels > 1 ? `${selectedSize.panels} piezas` : 'Pieza única'}
              </p>
            </div>

            <div className="detail-selects">
              <label className="detail-select-full">
                <span className="field-label">Medidas</span>
                <select
                  className="select-field"
                  value={selectedSize.id}
                  onChange={(e) => {
                    const nextSize = e.target.value;
                    setSizeId(nextSize);
                    notifyChange(nextSize, frameId, glassId);
                  }}
                >
                  {artwork.sizes.map((sz) => {
                    const szPrice = calculateArtworkPrice(
                      artwork,
                      sz,
                      frameId,
                      glassId
                    );
                    const delta = szPrice - livePrice;
                    const fp = calculateWallFootprint(sz);
                    return (
                      <option key={sz.id} value={sz.id}>
                        {sz.label} (ext. {formatCm(fp.totalSpanWidthCm)}×
                        {formatCm(fp.unitExtHeightCm)} cm)
                        {formatDelta(delta)}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label>
                <span className="field-label">Madera del marco</span>
                <select
                  className="select-field"
                  value={frameId}
                  onChange={(e) => {
                    const nextFrame = e.target.value as FrameOptionId;
                    setFrameId(nextFrame);
                    notifyChange(selectedSize.id, nextFrame, glassId);
                  }}
                >
                  {FRAME_OPTIONS.map((fr) => {
                    const frPrice = calculateArtworkPrice(
                      artwork,
                      selectedSize,
                      fr.id,
                      glassId
                    );
                    const delta = frPrice - livePrice;
                    return (
                      <option key={fr.id} value={fr.id}>
                        {fr.shortLabel}
                        {formatDelta(delta)}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label>
                <span className="field-label">Vidrio</span>
                <select
                  className="select-field"
                  value={glassId}
                  onChange={(e) => {
                    const nextGlass = e.target.value as GlassOptionId;
                    setGlassId(nextGlass);
                    notifyChange(selectedSize.id, frameId, nextGlass);
                  }}
                >
                  {GLASS_OPTIONS.map((gl) => {
                    const glPrice = calculateArtworkPrice(
                      artwork,
                      selectedSize,
                      frameId,
                      gl.id
                    );
                    const delta = glPrice - livePrice;
                    return (
                      <option key={gl.id} value={gl.id}>
                        {gl.shortLabel}
                        {formatDelta(delta)}
                      </option>
                    );
                  })}
                </select>
              </label>
            </div>

            {/* Selector visual de proporción sobre mueble real */}
            <div className="proportion-block">
              <div className="proportion-head">
                <h3>Proporción en el ambiente</h3>
                <select
                  aria-label="Mueble de referencia"
                  className="select-field"
                  style={{ width: 'auto', minHeight: '44px', paddingBlock: '6px' }}
                  value={furnitureId}
                  onChange={(e) =>
                    setFurnitureId(e.target.value as FurniturePresetId)
                  }
                >
                  {FURNITURE_PRESETS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="proportion-svg-wrap">
                <svg
                  viewBox={`0 0 ${wallW} ${svgH}`}
                  role="img"
                  aria-label={`Obra de ${formatCm(
                    artW
                  )} cm sobre ${selectedFurniture.label}: cubre el ${coveragePct}% del ancho`}
                >
                  {/* Cuadros a escala real en cm */}
                  {Array.from({ length: selectedSize.panels }, (_, idx) => {
                    const px =
                      artStartX +
                      idx * (footprint.unitExtWidthCm + selectedSize.gapCm);
                    const matPad = selectedSize.passepartoutCm;
                    return (
                      <g key={idx} transform={`translate(${px}, 8)`}>
                        <rect
                          x={0}
                          y={0}
                          width={footprint.unitExtWidthCm}
                          height={footprint.unitExtHeightCm}
                          fill={frameStrokeHex}
                        />
                        <rect
                          x={1.8}
                          y={1.8}
                          width={footprint.unitExtWidthCm - 3.6}
                          height={footprint.unitExtHeightCm - 3.6}
                          fill="#F9F7F2"
                        />
                        <image
                          href={
                            artwork.images.plates[idx] ??
                            artwork.images.plates[0]
                          }
                          x={1.8 + matPad}
                          y={1.8 + matPad}
                          width={Math.max(
                            4,
                            footprint.unitExtWidthCm - 3.6 - matPad * 2
                          )}
                          height={Math.max(
                            4,
                            footprint.unitExtHeightCm - 3.6 - matPad * 2
                          )}
                          preserveAspectRatio="xMidYMid slice"
                        />
                      </g>
                    );
                  })}

                  {/* Mueble a escala real en cm */}
                  <g transform={`translate(${furnX}, ${furnY})`}>
                    {furnitureId === 'sofa' && (
                      <>
                        <rect x={8} y={6} width={204} height={48} fill="#E0DAD0" stroke="#7A7265" strokeWidth="1" />
                        <rect x={14} y={12} width={94} height={32} fill="#ECE8E1" stroke="#7A7265" strokeWidth="0.9" />
                        <rect x={112} y={12} width={94} height={32} fill="#ECE8E1" stroke="#7A7265" strokeWidth="0.9" />
                        <rect x={4} y={44} width={212} height={24} fill="#E7E1D7" stroke="#7A7265" strokeWidth="1" />
                        <rect x={0} y={32} width={14} height={36} fill="#DDD6CA" stroke="#7A7265" strokeWidth="1" />
                        <rect x={206} y={32} width={14} height={36} fill="#DDD6CA" stroke="#7A7265" strokeWidth="1" />
                        <line x1={12} y1={68} x2={12} y2={76} stroke="#5A5750" strokeWidth="1.5" />
                        <line x1={208} y1={68} x2={208} y2={76} stroke="#5A5750" strokeWidth="1.5" />
                      </>
                    )}
                    {furnitureId === 'queen' && (
                      <>
                        <rect x={0} y={0} width={160} height={66} fill="#D9CEBE" stroke="#7A7265" strokeWidth="1" />
                        <rect x={10} y={16} width={66} height={28} fill="#F2EEE8" stroke="#7A7265" strokeWidth="0.9" />
                        <rect x={84} y={16} width={66} height={28} fill="#F2EEE8" stroke="#7A7265" strokeWidth="0.9" />
                        <rect x={0} y={40} width={160} height={46} fill="#EAE5DC" stroke="#7A7265" strokeWidth="1" />
                        <line x1={6} y1={86} x2={6} y2={94} stroke="#5A5750" strokeWidth="1.5" />
                        <line x1={154} y1={86} x2={154} y2={94} stroke="#5A5750" strokeWidth="1.5" />
                      </>
                    )}
                    {furnitureId === 'consola' && (
                      <>
                        <rect x={0} y={0} width={140} height={20} fill="#D3B998" stroke="#6E5943" strokeWidth="1" />
                        <line x1={70} y1={0} x2={70} y2={20} stroke="#6E5943" strokeWidth="0.9" />
                        <rect x={6} y={20} width={4} height={58} fill="#6E5943" />
                        <rect x={130} y={20} width={4} height={58} fill="#6E5943" />
                      </>
                    )}
                  </g>

                  {/* Línea de piso y cota del mueble */}
                  <line
                    x1={10}
                    y1={furnY + furnH}
                    x2={wallW - 10}
                    y2={furnY + furnH}
                    stroke="#8A8377"
                    strokeWidth="0.9"
                  />
                  <text
                    x={wallW / 2}
                    y={furnY + furnH + 17}
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="11"
                    fill="#46433D"
                  >
                    Obra {formatCm(artW)} cm · Mueble {furnW} cm
                  </text>
                </svg>
              </div>

              <p className="spec-mono" aria-live="polite" style={{ color: 'var(--ink-primary)' }}>
                Cubre el <strong>{coveragePct}%</strong> del ancho — {proportionHint}.
              </p>
            </div>

            <div className="detail-links-row">
              <button
                type="button"
                className="text-link"
                onClick={() =>
                  onLoadInWallTester(artwork, selectedSize.id, frameId, glassId)
                }
              >
                <span>Probar con mi propia foto</span>
                <svg viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M1 10h23m-7-7 7 7-7 7" />
                </svg>
              </button>

              <a
                href={buildWhatsAppUrl(whatsAppWallMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
                onClick={() =>
                  trackEvent('ContactWhatsApp', {
                    source: 'artwork_modal',
                    artwork: artwork.id,
                  })
                }
              >
                <span>Probalo en tu pared (WhatsApp)</span>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M3 17 17 3M4 3h13v13" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Barra fija inferior (siempre visible en desktop y móvil) */}
        <div className="detail-checkout-bar">
          <div aria-live="polite">
            <div className="eyebrow">
              {isCustomConfig
                ? 'Configuración a pedido'
                : selectedSize.panels > 1
                ? 'Precio del set'
                : 'Precio de obra'}{' '}
              · {PRODUCTION_LEAD_TIME}
            </div>
            <div className="detail-price-mono">{formatArs(livePrice)}</div>
          </div>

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
            <span>Agregar al carrito</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M3.5 7.2h17l.8 14.3H2.7ZM8.3 10V5.9a3.7 3.7 0 1 1 7.4 0V10" />
            </svg>
          </button>
        </div>
      </div>
    </dialog>
  );
};
