import React from 'react';
import {
  Artwork,
  FrameOptionId,
  SizeVariant,
  calculateWallFootprint,
} from '../data/artworks';

interface FramedArtworkPreviewProps {
  artwork: Artwork;
  size: SizeVariant;
  frameId: FrameOptionId;
  /** Escala en px por cada cm real */
  pxPerCm: number;
  /** Mostrar cotas técnicas en cm alrededor de la obra */
  showTechnicalCotas?: boolean;
}

export const FramedArtworkPreview: React.FC<FramedArtworkPreviewProps> = ({
  artwork,
  size,
  frameId,
  pxPerCm,
  showTechnicalCotas = false,
}) => {
  const footprint = calculateWallFootprint(size);

  const unitWidthPx = Math.max(36, footprint.unitExtWidthCm * pxPerCm);
  const unitHeightPx = Math.max(48, footprint.unitExtHeightCm * pxPerCm);
  const gapPx = size.panels > 1 ? Math.max(4, size.gapCm * pxPerCm) : 0;
  const mouldingPx = Math.max(3, Math.round(1.8 * pxPerCm));
  const matPaddingPx = Math.max(4, Math.round(size.passepartoutCm * pxPerCm));

  const panelsArray = Array.from({ length: size.panels }, (_, idx) => {
    const plateSrc =
      artwork.images.plates[idx] ?? artwork.images.plates[0];
    return { idx, plateSrc };
  });

  const frameClass =
    frameId === 'petiribi'
      ? 'frame-petiribi'
      : frameId === 'roble'
      ? 'frame-roble'
      : 'frame-negro';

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
            fontSize: '11px',
            color: 'var(--ink-secondary)',
          }}
        >
          <span
            style={{
              height: '7px',
              borderLeft: '1px solid var(--ink-secondary)',
            }}
          />
          <span
            style={{
              flex: 1,
              borderTop: '1px solid var(--ink-secondary)',
            }}
          />
          <span style={{ whiteSpace: 'nowrap', color: 'var(--ink-primary)' }}>
            {footprint.totalSpanWidthCm} cm ancho total
            {size.panels > 1 ? ` (${size.panels} pzas · calle ${size.gapCm} cm)` : ''}
          </span>
          <span
            style={{
              flex: 1,
              borderTop: '1px solid var(--ink-secondary)',
            }}
          />
          <span
            style={{
              height: '7px',
              borderRight: '1px solid var(--ink-secondary)',
            }}
          />
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          className="framed-assembly-row"
          style={{
            gap: `${gapPx}px`,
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
              fontSize: '11px',
              color: 'var(--ink-primary)',
            }}
          >
            <span
              style={{
                width: '7px',
                borderTop: '1px solid var(--ink-secondary)',
              }}
            />
            <div
              style={{
                flex: 1,
                borderLeft: '1px solid var(--ink-secondary)',
                margin: '4px 0',
              }}
            />
            <span style={{ whiteSpace: 'nowrap', padding: '2px 0' }}>
              {footprint.unitExtHeightCm} cm
            </span>
            <div
              style={{
                flex: 1,
                borderLeft: '1px solid var(--ink-secondary)',
                margin: '4px 0',
              }}
            />
            <span
              style={{
                width: '7px',
                borderBottom: '1px solid var(--ink-secondary)',
              }}
            />
          </div>
        )}
      </div>

      {showTechnicalCotas && (
        <div className="spec-mono" style={{ textAlign: 'center', fontSize: '11px' }}>
          Hoja {size.panelWidthCm}×{size.panelHeightCm} cm · Passepartout{' '}
          {size.passepartoutCm} cm · Perfil macizo 1,8 × 3,0 cm
        </div>
      )}
    </div>
  );
};
