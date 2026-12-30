import React from 'react';
import {
  Artwork,
  FrameOptionId,
  SizeVariant,
  calculateWallFootprint,
  formatCm,
} from '../data/artworks';

export type LightDirection = 'none' | 'left' | 'top' | 'right';

interface FramedArtworkPreviewProps {
  artwork: Artwork;
  size: SizeVariant;
  frameId: FrameOptionId;
  /** Escala en px por cada cm real */
  pxPerCm: number;
  /** Override opcional del passepartout (usado en Simulador Pro) */
  passepartoutOverrideCm?: number;
  /** Mostrar cotas técnicas en cm alrededor de la obra */
  showTechnicalCotas?: boolean;
  /** Dirección de la luz para proyectar sombra física de caja 3 cm en simulador */
  lightDirection?: LightDirection;
  /** Ajuste de luz ambiente sobre la obra (0.75 a 1.15) */
  ambientBrightness?: number;
}

export const FramedArtworkPreview: React.FC<FramedArtworkPreviewProps> = ({
  artwork,
  size,
  frameId,
  pxPerCm,
  passepartoutOverrideCm,
  showTechnicalCotas = false,
  lightDirection = 'none',
  ambientBrightness = 1,
}) => {
  const footprint = calculateWallFootprint(size);
  const effectiveMatCm =
    passepartoutOverrideCm !== undefined
      ? passepartoutOverrideCm
      : size.passepartoutCm;

  const unitWidthPx = Math.max(24, footprint.unitExtWidthCm * pxPerCm);
  const unitHeightPx = Math.max(30, footprint.unitExtHeightCm * pxPerCm);
  const gapPx = size.panels > 1 ? Math.max(3, size.gapCm * pxPerCm) : 0;
  const mouldingPx = Math.max(2, Math.round(1.8 * pxPerCm));
  const matPaddingPx =
    effectiveMatCm <= 0 ? 0 : Math.max(2, Math.round(effectiveMatCm * pxPerCm));

  const panelsArray = Array.from({ length: size.panels }, (_, idx) => ({
    idx,
    plateSrc: artwork.images.plates[idx] ?? artwork.images.plates[0],
  }));

  const frameClass =
    frameId === 'petiribi'
      ? 'frame-petiribi'
      : frameId === 'roble'
      ? 'frame-roble'
      : 'frame-negro';

  // Sombra física proyectada de marco caja de 3 cm dentro del simulador de pared
  const shadowOffset = Math.max(3, Math.round(2.4 * pxPerCm));
  const shadowBlur = Math.max(5, Math.round(3.6 * pxPerCm));
  const dropShadowFilter =
    lightDirection === 'left'
      ? `drop-shadow(${shadowOffset}px ${Math.round(shadowOffset * 0.7)}px ${shadowBlur}px rgba(20, 18, 15, 0.34))`
      : lightDirection === 'right'
      ? `drop-shadow(${-shadowOffset}px ${Math.round(shadowOffset * 0.7)}px ${shadowBlur}px rgba(20, 18, 15, 0.34))`
      : lightDirection === 'top'
      ? `drop-shadow(0px ${shadowOffset}px ${shadowBlur}px rgba(20, 18, 15, 0.34))`
      : '';

  const brightnessFilter =
    ambientBrightness !== 1 ? `brightness(${ambientBrightness.toFixed(2)})` : '';
  const combinedFilter = [dropShadowFilter, brightnessFilter]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: showTechnicalCotas ? '12px' : '0px',
      }}
    >
      {showTechnicalCotas && (
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--ink-secondary)',
          }}
        >
          <span style={{ height: '7px', borderLeft: '1px solid var(--ink-secondary)' }} />
          <span style={{ flex: 1, borderTop: '1px solid var(--ink-secondary)' }} />
          <span style={{ whiteSpace: 'nowrap', color: 'var(--ink-primary)' }}>
            {formatCm(footprint.totalSpanWidthCm)} cm
            {size.panels > 1
              ? ` (${size.panels} piezas · calle ${size.gapCm} cm)`
              : ''}
          </span>
          <span style={{ flex: 1, borderTop: '1px solid var(--ink-secondary)' }} />
          <span style={{ height: '7px', borderRight: '1px solid var(--ink-secondary)' }} />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          className="framed-assembly-row"
          style={{
            gap: `${gapPx}px`,
            filter: combinedFilter || undefined,
          }}
        >
          {panelsArray.map((panel) => (
            <div
              key={panel.idx}
              className={`framed-unit ${frameClass}`}
              style={{
                width: `${unitWidthPx}px`,
                height: `${unitHeightPx}px`,
                borderWidth: `${mouldingPx}px`,
                padding: `${matPaddingPx}px`,
              }}
            >
              <div className="framed-passepartout-window">
                <img
                  src={panel.plateSrc}
                  alt={`${artwork.title} — panel ${panel.idx + 1}`}
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>

        {showTechnicalCotas && (
          <div
            style={{
              height: `${unitHeightPx}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--ink-primary)',
            }}
          >
            <span style={{ width: '7px', borderTop: '1px solid var(--ink-secondary)' }} />
            <div style={{ flex: 1, borderLeft: '1px solid var(--ink-secondary)', margin: '4px 0' }} />
            <span style={{ whiteSpace: 'nowrap', padding: '2px 0' }}>
              {formatCm(footprint.unitExtHeightCm)} cm
            </span>
            <div style={{ flex: 1, borderLeft: '1px solid var(--ink-secondary)', margin: '4px 0' }} />
            <span style={{ width: '7px', borderBottom: '1px solid var(--ink-secondary)' }} />
          </div>
        )}
      </div>

      {showTechnicalCotas && (
        <div className="spec-mono" style={{ textAlign: 'center' }}>
          Hoja {size.panelWidthCm}×{size.panelHeightCm} cm · Passepartout{' '}
          {effectiveMatCm} cm · Frente varilla 1,8 cm
        </div>
      )}
    </div>
  );
};
