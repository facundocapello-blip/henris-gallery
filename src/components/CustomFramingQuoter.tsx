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
  formatCm,
} from '../data/artworks';
import { trackEvent } from '../lib/tracking';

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

const PRESETS = [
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
  const [glass, setGlass] = useState<CustomGlassId>('comun');

  const rawW = Number(widthInput);
  const rawH = Number(heightInput);
  const invalid =
    !Number.isFinite(rawW) ||
    !Number.isFinite(rawH) ||
    rawW <= 0 ||
    rawH <= 0;
  const isSpecialSize =
    invalid || rawW < 20 || rawW > 160 || rawH < 20 || rawH > 160;

  const quote = calculateCustomFrameQuote({
    widthCm: Number.isFinite(rawW) ? rawW : 50,
    heightCm: Number.isFinite(rawH) ? rawH : 70,
    workType,
    wood,
    matCm,
    glass,
  });

  const selectedWork =
    CUSTOM_WORK_TYPES.find((w) => w.id === workType) ?? CUSTOM_WORK_TYPES[0];
  const selectedWood =
    CUSTOM_WOODS.find((w) => w.id === wood) ?? CUSTOM_WOODS[0];

  const isBastidor = workType === 'bastidor';
  const matLabel = isBastidor
    ? 'Sin passepartout (calle flotante 0,8 cm)'
    : quote.effectiveMatCm === 0
    ? 'Sin margen (a filo)'
    : `Passepartout ${quote.effectiveMatCm} cm`;

  const glassLabel = !quote.needsGlass
    ? 'Sin vidrio (bastidor)'
    : glass === 'museo'
    ? 'Antireflejo Museo (UV 70%)'
    : 'Float 2 mm';

  const whatsAppMsg = isSpecialSize
    ? [
        'Hola Henris Gallery, quisiera cotizar un enmarcado en medida especial:',
        `• Medida de mi obra: ${rawW} × ${rawH} cm`,
        `• Soporte: ${selectedWork.label}`,
        `• Madera: ${selectedWood.label}`,
        `• ${matLabel} · ${glassLabel}`,
        '¿Me pueden pasar presupuesto de taller?',
      ].join('\n')
    : [
        'Hola Henris Gallery, envío ficha técnica desde el cotizador de enmarcado a medida:',
        `• Medida de mi obra: ${formatCm(quote.clampedW)} × ${formatCm(
          quote.clampedH
        )} cm`,
        `• Soporte: ${selectedWork.label}`,
        `• Madera: ${selectedWood.label}`,
        `• ${matLabel} · Vidrio ${glassLabel}`,
        `• Exterior final estimado: ${formatCm(quote.outerWidthCm)} × ${formatCm(
          quote.outerHeightCm
        )} cm`,
        `• Valor orientativo web: ${formatArs(quote.estimatedArs)}`,
      ].join('\n');

  // Escala del diagrama SVG
  const maxDim = Math.max(quote.outerWidthCm, quote.outerHeightCm);
  const k = 200 / maxDim;
  const W = quote.outerWidthCm * k;
  const H = quote.outerHeightCm * k;
  const innerW = (quote.outerWidthCm - 3.6) * k;
  const innerH = (quote.outerHeightCm - 3.6) * k;
  const workW = quote.clampedW * k;
  const workH = quote.clampedH * k;
  const cx = 180;
  const cy = 140;

  return (
    <section
      id="enmarcado-a-medida"
      className="wrap section-pad"
      aria-label="Cotizador interactivo de enmarcado a medida"
    >
      <div className="section-head">
        <div>
          <p className="eyebrow" style={{ marginBottom: '10px' }}>
            TALLER DE BUENOS AIRES
          </p>
          <h2 className="section-title">
            Enmarcado <em>a medida</em>
          </h2>
        </div>
      </div>

      <div className="quoter-grid">
        <div>
          <p className="body-copy">
            Medí tu fotografía, lámina o bastidor sin marco ni margen. Calculá
            al instante la medida exterior terminada y el presupuesto orientativo
            de taller.
          </p>

          <div
            className="preset-row"
            role="group"
            aria-label="Medidas frecuentes"
          >
            {PRESETS.map((p) => {
              const active = !isSpecialSize && rawW === p.w && rawH === p.h;
              return (
                <button
                  key={p.label}
                  type="button"
                  className="preset-chip"
                  aria-pressed={active}
                  onClick={() => {
                    setWidthInput(String(p.w));
                    setHeightInput(String(p.h));
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <form
            className="quoter-form-grid"
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            <label>
              <span className="field-label">Ancho (cm)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                min={20}
                max={160}
                className="input-field"
                value={widthInput}
                onChange={(e) => setWidthInput(e.target.value)}
              />
            </label>

            <label>
              <span className="field-label">Alto (cm)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                min={20}
                max={160}
                className="input-field"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
              />
            </label>

            <label>
              <span className="field-label">Tipo de obra</span>
              <select
                className="select-field"
                value={workType}
                onChange={(e) =>
                  setWorkType(e.target.value as CustomWorkTypeId)
                }
              >
                {CUSTOM_WORK_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="field-label">Madera maciza</span>
              <select
                className="select-field"
                value={wood}
                onChange={(e) => setWood(e.target.value as CustomWoodId)}
              >
                {CUSTOM_WOODS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="field-label">Passepartout</span>
              <select
                className="select-field"
                disabled={isBastidor}
                value={isBastidor ? 0 : matCm}
                onChange={(e) =>
                  setMatCm(Number(e.target.value) as CustomMatCm)
                }
              >
                <option value={0}>Sin passepartout</option>
                <option value={5}>5 cm libre de ácido</option>
                <option value={8}>8 cm libre de ácido</option>
              </select>
            </label>

            <label>
              <span className="field-label">Vidrio</span>
              <select
                className="select-field"
                disabled={isBastidor}
                value={glass}
                onChange={(e) => setGlass(e.target.value as CustomGlassId)}
              >
                {isBastidor ? (
                  <option value="comun">Sin vidrio (bastidor)</option>
                ) : (
                  <>
                    <option value="comun">Float 2 mm</option>
                    <option value="museo">Antireflejo Museo (UV 70%)</option>
                  </>
                )}
              </select>
            </label>
          </form>

          <p className="spec-mono">
            {isBastidor
              ? 'Cajón americano con separación flotante de 0,8 cm por lado, sin vidrio ni passepartout.'
              : `Frente de varilla 1,8 cm por lado · Plazo estimado: ${PRODUCTION_LEAD_TIME}.`}
          </p>

          {isSpecialSize && (
            <div className="quoter-notice" role="status" aria-live="polite" style={{ marginTop: '12px' }}>
              {invalid
                ? 'Ingresá dos medidas válidas en centímetros.'
                : 'El cálculo automático cubre de 20 a 160 cm por lado. Podés enviar tu medida especial directo al taller por WhatsApp.'}
            </div>
          )}
        </div>

        <div className="quoter-summary">
          <div className="quoter-diagram-box">
            {isSpecialSize ? (
              <p className="body-copy" style={{ textAlign: 'center' }}>
                {invalid
                  ? 'Completá ancho y alto para ver el despiece exterior.'
                  : `Medida especial (${rawW} × ${rawH} cm): la cotizamos a mano en el taller para confirmar disponibilidad de varilla y vidrio.`}
              </p>
            ) : (
              <svg
                viewBox="0 0 360 284"
                role="img"
                aria-label={`Despiece frontal: exterior ${formatCm(
                  quote.outerWidthCm
                )} por ${formatCm(quote.outerHeightCm)} cm`}
              >
                {/* Cota superior */}
                <path
                  d={`M${cx - W / 2} ${cy - H / 2 - 14}v8m0-4h${W}m0-4v8`}
                  fill="none"
                  stroke="#5A5750"
                  strokeWidth="0.9"
                />
                <text
                  x={cx}
                  y={cy - H / 2 - 20}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="12"
                  fill="#161614"
                >
                  {formatCm(quote.outerWidthCm)} cm
                </text>

                {/* Cota derecha */}
                <path
                  d={`M${cx + W / 2 + 10} ${cy - H / 2}h8m-4 0v${H}m-4 0h8`}
                  fill="none"
                  stroke="#5A5750"
                  strokeWidth="0.9"
                />
                <g transform={`translate(${cx + W / 2 + 30}, ${cy}) rotate(-90)`}>
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="12"
                    fill="#161614"
                  >
                    {formatCm(quote.outerHeightCm)} cm
                  </text>
                </g>

                {/* Marco + passepartout + obra */}
                <rect
                  x={cx - W / 2}
                  y={cy - H / 2}
                  width={W}
                  height={H}
                  fill={selectedWood.swatchHex}
                />
                <rect
                  x={cx - innerW / 2}
                  y={cy - innerH / 2}
                  width={innerW}
                  height={innerH}
                  fill={isBastidor ? '#4C4338' : '#F9F7F2'}
                />
                <rect
                  x={cx - workW / 2}
                  y={cy - workH / 2}
                  width={workW}
                  height={workH}
                  fill="#D6CFC3"
                  stroke="#8C857A"
                  strokeWidth="0.8"
                />
                <text
                  x={cx}
                  y={cy + H / 2 + 22}
                  textAnchor="middle"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="11"
                  fill="#5A5750"
                >
                  {formatCm(quote.clampedW)} × {formatCm(quote.clampedH)} cm de obra
                </text>
              </svg>
            )}
          </div>

          <div className="quoter-totals" aria-live="polite">
            <div>
              <span className="eyebrow">Exterior estimado</span>
              <div className="quoter-value-mono">
                {invalid
                  ? '—'
                  : isSpecialSize
                  ? `${rawW} × ${rawH} cm (obra)`
                  : `${formatCm(quote.outerWidthCm)} × ${formatCm(
                      quote.outerHeightCm
                    )} cm`}
              </div>
            </div>
            <div>
              <span className="eyebrow">Valor estimado</span>
              <div className="quoter-value-mono">
                {invalid
                  ? '—'
                  : isSpecialSize
                  ? 'A consultar'
                  : formatArs(quote.estimatedArs)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <a
              href={invalid ? undefined : buildWhatsAppUrl(whatsAppMsg)}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={invalid}
              className="btn-primary"
              onClick={(e) => {
                if (invalid) {
                  e.preventDefault();
                  return;
                }
                trackEvent('CustomQuoteWhatsApp', {
                  width: rawW,
                  height: rawH,
                  wood,
                  special: isSpecialSize,
                });
              }}
            >
              <span>Enviar ficha técnica por WhatsApp</span>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M3 17 17 3M4 3h13v13" />
              </svg>
            </a>

            {!isSpecialSize && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  onAddCustomToCart({
                    id: `custom-${quote.clampedW}x${quote.clampedH}-${workType}-${wood}-${quote.effectiveMatCm}-${glass}`,
                    title: `Enmarcado a Medida ${formatCm(
                      quote.clampedW
                    )}×${formatCm(quote.clampedH)} cm`,
                    specSummary: `${selectedWork.label} · ${selectedWood.label} · ${matLabel} · ${glassLabel} (Ext. ${formatCm(
                      quote.outerWidthCm
                    )}×${formatCm(quote.outerHeightCm)} cm)`,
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
                <span>Sumar este enmarcado al pedido</span>
                <span className="spec-mono" style={{ color: 'inherit' }}>
                  {formatArs(quote.estimatedArs, false)}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
