import React, { useState } from 'react';
import {
  CUSTOM_WOODS,
  CUSTOM_WORK_TYPES,
  CustomGlassId,
  CustomMatCm,
  CustomWoodId,
  CustomWorkTypeId,
  PRODUCTION_LEAD_TIME,
  buildWhatsAppUrl,
  calculateCustomFrameQuote,
  formatArs,
} from '../data/artworks';

export interface CustomFrameCartPayload {
  id: string;
  title: string;
  specSummary: string;
  unitPriceArs: number;
  customPreview: {
    widthCm: number;
    heightCm: number;
    outerWidthCm: number;
    outerHeightCm: number;
    woodHex: string;
  };
}

interface CustomFramingQuoterProps {
  onAddCustomToCart: (payload: CustomFrameCartPayload) => void;
}

const PRESET_DIMENSIONS: { label: string; w: number; h: number }[] = [
  { label: '30×40 cm', w: 30, h: 40 },
  { label: '50×70 cm', w: 50, h: 70 },
  { label: '70×100 cm', w: 70, h: 100 },
  { label: '90×120 cm', w: 90, h: 120 },
];

export const CustomFramingQuoter: React.FC<CustomFramingQuoterProps> = ({
  onAddCustomToCart,
}) => {
  const [widthInput, setWidthInput] = useState<string>('50');
  const [heightInput, setHeightInput] = useState<string>('70');
  const [workType, setWorkType] = useState<CustomWorkTypeId>('lamina');
  const [wood, setWood] = useState<CustomWoodId>('petiribi');
  const [matCm, setMatCm] = useState<CustomMatCm>(5);
  const [glass, setGlass] = useState<CustomGlassId>('museo');

  const rawW = Number(widthInput);
  const rawH = Number(heightInput);
  const incomplete = !Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW <= 0 || rawH <= 0;
  const liveOutOfBounds = incomplete || rawW < 20 || rawW > 160 || rawH < 20 || rawH > 160;

  const quote = calculateCustomFrameQuote({
    widthCm: Number.isNaN(rawW) ? 50 : rawW,
    heightCm: Number.isNaN(rawH) ? 70 : rawH,
    workType,
    wood,
    matCm,
    glass,
  });

  const selectedWork =
    CUSTOM_WORK_TYPES.find((w) => w.id === workType) ?? CUSTOM_WORK_TYPES[0];
  const selectedWood =
    CUSTOM_WOODS.find((w) => w.id === wood) ?? CUSTOM_WOODS[0];

  const matLabel =
    workType === 'bastidor'
      ? 'No aplica (calle flotante 0,8 cm)'
      : quote.effectiveMatCm === 0
      ? 'Sin passepartout (a filo)'
      : `Passepartout algodón ${quote.effectiveMatCm} cm`;

  const glassLabel = !quote.needsGlass
    ? 'Sin vidrio (bastidor sobre tela)'
    : glass === 'museo'
    ? 'Antireflejo Museo (UV 70%)'
    : 'Vidrio Float Común 2mm';

  const whatsAppQuoteMsg = [
    'Hola Henris Gallery, envío ficha técnica desde el cotizador de enmarcado a medida:',
    `• Medida de mi obra: ${quote.clampedW} × ${quote.clampedH} cm`,
    `• Tipo de soporte: ${selectedWork.label}`,
    `• Madera seleccionada: ${selectedWood.label}`,
    `• Passepartout: ${matLabel}`,
    `• Vidrio: ${glassLabel}`,
    `• Medida exterior final calculada: ${quote.outerWidthCm} × ${quote.outerHeightCm} cm`,
    `• Estimación web: ${formatArs(quote.estimatedArs)}`,
    'Quedo atento para coordinar recepción o retiro de la obra en Buenos Aires.',
  ].join('\n');

  const maxOuter = Math.max(quote.outerWidthCm, quote.outerHeightCm);
  const svgScale = 150 / maxOuter;
  const drawOuterW = quote.outerWidthCm * svgScale;
  const drawOuterH = quote.outerHeightCm * svgScale;
  const drawWorkW = quote.clampedW * svgScale;
  const drawWorkH = quote.clampedH * svgScale;

  const specialRequest = [
    'Hola Henris Gallery, quisiera cotizar una medida especial.',
    'Obra de ' + rawW + ' × ' + rawH + ' cm · ' + selectedWork.label,
    selectedWood.label, matLabel, glassLabel,
  ].join('\n');

  return (
    <section
      id="enmarcado-a-medida"
      className="quoter-section"
      aria-label="Cotizador interactivo de enmarcado a medida"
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
          <h2 className="title-serif-lg">
            Cotizá el marco para tu propia obra, lámina o fotografía.
          </h2>
          <p className="body-copy">
            Ingresá las medidas exactas del papel o bastidor (entre 20 y 160 cm)
            para calcular la medida exterior terminada y el presupuesto de
            taller en tiempo real.
          </p>
        </div>

        <div className="quoter-layout">
          <div className="quoter-form-panel">
            <div className="field-group">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span className="field-label">
                  Dimensiones de tu obra (20 a 160 cm)
                </span>
                <div
                  style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}
                  role="group"
                  aria-label="Medidas frecuentes"
                >
                  {PRESET_DIMENSIONS.map((preset) => {
                    const isPresetActive =
                      !liveOutOfBounds && rawW === preset.w && quote.clampedH === preset.h;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        aria-pressed={isPresetActive}
                        className={`preset-chip ${
                          isPresetActive ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setWidthInput(String(preset.w));
                          setHeightInput(String(preset.h));
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="dimensions-row">
                <div>
                  <label
                    htmlFor="custom-width-cm"
                    className="spec-mono"
                    style={{ display: 'block', marginBottom: '4px' }}
                  >
                    Ancho (cm)
                  </label>
                  <input
                    id="custom-width-cm"
                    type="number"
                    min={20}
                    max={160}
                    inputMode="numeric"
                    className="input-architectural"
                    value={widthInput}
                    onChange={(e) => {
                      setWidthInput(e.target.value);
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-height-cm"
                    className="spec-mono"
                    style={{ display: 'block', marginBottom: '4px' }}
                  >
                    Alto (cm)
                  </label>
                  <input
                    id="custom-height-cm"
                    type="number"
                    min={20}
                    max={160}
                    inputMode="numeric"
                    className="input-architectural"
                    value={heightInput}
                    onChange={(e) => {
                      setHeightInput(e.target.value);
                    }}
                  />
                </div>
              </div>

              {liveOutOfBounds && (
                <div
                  role="status"
                  aria-live="polite"
                  className="spec-mono"
                  style={{
                    color: 'var(--ink-primary)',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-control)',
                    padding: '8px 12px',
                  }}
                >
                  {incomplete ? 'Completá las dos medidas en centímetros.' : 'El cálculo automático admite de 20 a 160 cm por lado. Consultá al taller por tu medida especial.'}
                </div>
              )}
            </div>

            <div className="field-group">
              <span className="field-label">Tipo de soporte</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {CUSTOM_WORK_TYPES.map((item) => {
                  const isSelected = workType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setWorkType(item.id)}
                    >
                      <span className="option-tile-title">{item.label}</span>
                      <span className="option-tile-sub">{item.detail}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Madera maciza</span>
              <div className="option-grid-2">
                {CUSTOM_WOODS.map((item) => {
                  const isSelected = wood === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setWood(item.id)}
                    >
                      <span className="option-tile-title swatch-inline">
                        <span
                          className="wood-dot"
                          style={{ backgroundColor: item.swatchHex }}
                        />
                        {item.label}
                      </span>
                      <span className="option-tile-sub">{item.spec}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Passepartout libre de ácido</span>
              <div className="option-grid-3">
                {([0, 5, 8] as CustomMatCm[]).map((cm) => {
                  const disabled = workType === 'bastidor';
                  const isSelected = !disabled && matCm === cm;
                  return (
                    <button
                      key={cm}
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      className={`option-tile ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setMatCm(cm)}
                    >
                      <span className="option-tile-title">
                        {cm === 0 ? 'Sin passepartout' : `${cm} cm`}
                      </span>
                      <span className="option-tile-sub">
                        {cm === 0
                          ? 'Montaje directo'
                          : `Suma +${cm * 2} cm por eje`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">Acristalado</span>
              <div className="option-grid-2">
                <button
                  type="button"
                  disabled={!quote.needsGlass}
                  aria-pressed={quote.needsGlass && glass === 'comun'}
                  className={`option-tile ${
                    quote.needsGlass && glass === 'comun' ? 'is-selected' : ''
                  }`}
                  onClick={() => setGlass('comun')}
                >
                  <span className="option-tile-title">Común (Float 2mm)</span>
                  <span className="option-tile-sub">
                    Cristal óptico transparente
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!quote.needsGlass}
                  aria-pressed={quote.needsGlass && glass === 'museo'}
                  className={`option-tile ${
                    quote.needsGlass && glass === 'museo' ? 'is-selected' : ''
                  }`}
                  onClick={() => setGlass('museo')}
                >
                  <span className="option-tile-title">Antireflejo Museo</span>
                  <span className="option-tile-sub">
                    Sin reflejos + filtro UV 70%
                  </span>
                </button>
              </div>
            </div>
          </div>

          {liveOutOfBounds ? (
            <div className="quoter-summary-panel" aria-live="polite">
              <h3 className="title-serif-md">{incomplete ? 'Faltan medidas válidas' : 'Medida especial'}</h3>
              {!incomplete && <>
                <p>{rawW} × {rawH} cm · Precio a confirmar en taller.</p>
                <a className="btn-primary" target="_blank" rel="noopener noreferrer" href={buildWhatsAppUrl(specialRequest)}>Consultar por WhatsApp</a>
              </>}
            </div>
          ) : (
          <div className="quoter-summary-panel">
            <h3 className="title-serif-md">Despiece y medida exterior</h3>

            <div
              style={{
                marginTop: '16px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-hairline)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <svg
                viewBox="0 0 220 190"
                style={{ width: '100%', maxWidth: '260px', height: 'auto' }}
                role="img"
                aria-label={`Corte frontal técnico: exterior ${quote.outerWidthCm} por ${quote.outerHeightCm} cm`}
              >
                <rect
                  x={110 - drawOuterW / 2}
                  y={95 - drawOuterH / 2}
                  width={drawOuterW}
                  height={drawOuterH}
                  fill="#F2EFE9"
                  stroke={selectedWood.swatchHex}
                  strokeWidth="5"
                />
                <rect
                  x={110 - drawWorkW / 2}
                  y={95 - drawWorkH / 2}
                  width={drawWorkW}
                  height={drawWorkH}
                  fill="#DAD4C8"
                  stroke="#9B9488"
                  strokeWidth="0.9"
                />
                <text
                  x="110"
                  y="98"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#161614"
                >
                  {quote.clampedW}×{quote.clampedH} cm
                </text>
              </svg>
              <span className="spec-mono" style={{ color: 'var(--ink-primary)' }}>
                Medida exterior final: {quote.outerWidthCm} ×{' '}
                {quote.outerHeightCm} cm
              </span>
            </div>

            <div className="summary-spec-list">
              <div className="summary-spec-row">
                <span className="summary-spec-key">Medida interna obra</span>
                <span className="summary-spec-val">
                  {quote.clampedW} × {quote.clampedH} cm
                </span>
              </div>
              <div className="summary-spec-row">
                <span className="summary-spec-key">Soporte / Montaje</span>
                <span className="summary-spec-val">{selectedWork.label}</span>
              </div>
              <div className="summary-spec-row">
                <span className="summary-spec-key">Varilla maciza</span>
                <span className="summary-spec-val">{selectedWood.label}</span>
              </div>
              <div className="summary-spec-row">
                <span className="summary-spec-key">Passepartout</span>
                <span className="summary-spec-val">{matLabel}</span>
              </div>
              <div className="summary-spec-row">
                <span className="summary-spec-key">Vidrio</span>
                <span className="summary-spec-val">{glassLabel}</span>
              </div>
              <div className="summary-spec-row">
                <span className="summary-spec-key">Medida exterior final</span>
                <span className="summary-spec-val">
                  {quote.outerWidthCm} × {quote.outerHeightCm} cm
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500 }}>
                  Estimación de taller
                </div>
                <div className="spec-mono">{PRODUCTION_LEAD_TIME}</div>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '22px',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatArs(quote.estimatedArs)}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a
                href={buildWhatsAppUrl(whatsAppQuoteMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Enviar ficha técnica por WhatsApp
              </a>

              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  onAddCustomToCart({
                    id: `custom-${quote.clampedW}x${quote.clampedH}-${workType}-${wood}-${quote.effectiveMatCm}-${glass}`,
                    title: `Enmarcado a Medida ${quote.clampedW}×${quote.clampedH} cm`,
                    specSummary: `${selectedWork.label} · ${selectedWood.label} · ${matLabel} · ${glassLabel} (Ext. ${quote.outerWidthCm}×${quote.outerHeightCm} cm)`,
                    unitPriceArs: quote.estimatedArs,
                    customPreview: {
                      widthCm: quote.clampedW,
                      heightCm: quote.clampedH,
                      outerWidthCm: quote.outerWidthCm,
                      outerHeightCm: quote.outerHeightCm,
                      woodHex: selectedWood.swatchHex,
                    },
                  })
                }
              >
                Sumar este enmarcado al pedido ({formatArs(quote.estimatedArs)})
              </button>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
};
