import React, { useState } from 'react';
import { DEFAULT_SIZE, FROM_PRICE, Product, findProduct, isPortrait, money } from '../data/catalog';
import { Cover, Framed } from './Photo';

const PICKS = ['sunrise-in-greece', 'locked-out', 'porsche-9ii-iv', 'diego-maradona-iii']
  .map(findProduct)
  .filter((p): p is Product => Boolean(p));

export const Hero: React.FC<{ onOpen: (p: Product) => void }> = ({ onOpen }) => {
  const [current, setCurrent] = useState(PICKS[0]);
  return (
    <section className="hero" aria-label="Elegí la foto y mirala en la pared">
      <div className="hero-text">
        <h1>Elegí la foto. Mirala en la pared.</h1>
        <p>Lámina sola o con marco y vidrio, lista para colgar.</p>
        <button type="button" className="btn" onClick={() => onOpen(current)}>
          Elegir medida y marco
        </button>
      </div>
      <div className={`hero-art${isPortrait(current) ? ' is-portrait' : ''}`}>
        <Framed product={current} frame="madera" size={DEFAULT_SIZE} px={768} eager />
      </div>
      <div className="hero-picker">
        {PICKS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="thumb"
            aria-pressed={p.id === current.id}
            aria-label={`Ver ${p.title} en la pared`}
            onClick={() => setCurrent(p)}
          >
            <Cover product={p} px={300} />
          </button>
        ))}
        <p>
          {current.title}
          <b>Desde {money(FROM_PRICE)}</b>
        </p>
      </div>
    </section>
  );
};
