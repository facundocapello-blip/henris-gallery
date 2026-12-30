import React, { useState } from 'react';
import { money, whatsappUrl } from '../data/catalog';
import { GLASSES, GlassId, MATS, MAX_CM, MIN_CM, WOODS, WORKS, estimate } from '../data/custom';
import { trackEvent } from '../lib/tracking';

const PRESETS = [
  [30, 40],
  [50, 70],
  [70, 100],
  [90, 120],
];
const cm = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

export const Framing: React.FC = () => {
  const [width, setWidth] = useState('50');
  const [height, setHeight] = useState('70');
  const [work, setWork] = useState<(typeof WORKS)[number]>(WORKS[0]);
  const [wood, setWood] = useState<(typeof WOODS)[number]>(WOODS[0]);
  const [mat, setMat] = useState<number>(5);
  const [glass, setGlass] = useState<GlassId>('comun');

  const w = Number(width);
  const h = Number(height);
  const missing = !(w > 0 && h > 0);
  const inRange = [w, h].every((n) => n >= MIN_CM && n <= MAX_CM);
  const quote = inRange ? estimate({ w, h, work, wood, matCm: mat, glass }) : null;

  const message = [
    'Hola Henris, quiero enmarcar algo mío:',
    `- ${work.label} de ${cm(w)} × ${cm(h)} cm`,
    `- Marco: ${wood.label}`,
    ...(work.glass
      ? [
          `- Paspartú: ${mat ? `${mat} cm` : 'no'}`,
          `- ${GLASSES.find((g) => g.id === glass)?.label}`,
        ]
      : []),
    ...(quote ? [`Precio estimado en la página: ${money(quote.price)}`] : []),
  ].join('\n');

  const chip = (label: string, on: boolean, act: () => void, color?: string) => (
    <button key={label} type="button" className="chip" aria-pressed={on} onClick={act}>
      {color && <i style={{ background: color }} />}
      {label}
    </button>
  );
  const field = (label: string, value: string, set: (v: string) => void) => (
    <label className="field">
      {label}
      <input type="number" inputMode="decimal" min={1} step="0.5" value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );

  return (
    <section className="section" id="enmarcado" aria-labelledby="framing-title">
      <div className="framing">
        <img src="./images/mesa-marcos.webp" alt="Muestras de marcos y paspartú sobre una mesa de madera" loading="lazy" />
        <div className="framing-form">
          <div>
            <h2 id="framing-title">También enmarcamos lo tuyo</h2>
            <p>Una foto, una lámina o una tela. Poné las medidas y te damos un precio estimado.</p>
          </div>
          <div>
            <h3>Medida, sin marco</h3>
            <div className="chips">
              {PRESETS.map(([a, b]) =>
                chip(`${a}×${b}`, w === a && h === b, () => {
                  setWidth(String(a));
                  setHeight(String(b));
                }),
              )}
            </div>
            <div className="fields">
              {field('Ancho en cm', width, setWidth)}
              {field('Alto en cm', height, setHeight)}
            </div>
          </div>
          <div>
            <h3>Qué es</h3>
            <div className="chips" role="group" aria-label="Qué es">
              {WORKS.map((x) => chip(x.label, x.id === work.id, () => setWork(x)))}
            </div>
          </div>
          <div>
            <h3>Marco</h3>
            <div className="chips" role="group" aria-label="Marco">
              {WOODS.map((x) => chip(x.label, x.id === wood.id, () => setWood(x), x.color))}
            </div>
          </div>
          {work.glass && (
            <div className="pair">
              <div>
                <h3>Paspartú</h3>
                <div className="chips" role="group" aria-label="Paspartú">
                  {MATS.map((x) => chip(x.label, x.cm === mat, () => setMat(x.cm)))}
                </div>
              </div>
              <div>
                <h3>Vidrio</h3>
                <div className="chips" role="group" aria-label="Vidrio">
                  {GLASSES.map((x) => chip(x.label, x.id === glass, () => setGlass(x.id)))}
                </div>
              </div>
            </div>
          )}
          <div className="price" aria-live="polite">
            {quote ? (
              <>
                <strong>{money(quote.price)}</strong>
                <p>
                  Precio estimado, te lo confirmamos por WhatsApp. Con marco mide {cm(quote.outerW)} × {cm(quote.outerH)} cm.
                </p>
              </>
            ) : (
              <p>{missing ? 'Poné el ancho y el alto.' : 'Esa medida es especial: te pasamos el precio por WhatsApp.'}</p>
            )}
          </div>
          {!missing && (
            <a
              className="btn"
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('CustomQuoteWhatsApp', { work: work.id, value: quote?.price })}
            >
              Pedir por WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
