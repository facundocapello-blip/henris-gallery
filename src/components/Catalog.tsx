import React, { useEffect, useState } from 'react';
import {
  FrameId,
  INSTALLMENTS,
  PRODUCTS,
  Product,
  SIZES,
  Size,
  THEMES,
  Theme,
  findProduct,
  isPortrait,
  line,
  money,
  plain,
  priceOf,
} from '../data/catalog';
import { Cover, Framed } from './Photo';

const PAGE = 12;
/** Lugares de ancho doble: con 12 cuadros cierran cuatro filas justas. */
const WIDE = new Set([0, 5, 6, 11]);
const THEME_COVER: Record<Theme, string> = {
  Mar: 'sunrise-in-greece',
  Ciudades: 'sport-park-welcome',
  Animales: 'king',
  Autos: 'porsche-9ii-iv',
  Deportes: 'diego-maradona-iii',
  Música: 'gustavo-cerati',
  Minimalistas: 'biking-home',
  Naturaleza: 'yulong-river',
};

interface CardProps {
  product: Product;
  size: Size;
  frame: FrameId;
  onOpen: (p: Product, from?: Element | null) => void;
  onAdd: (p: Product) => void;
  wide?: boolean;
}

export const ProductCard: React.FC<CardProps> = ({ product, size, frame, onOpen, onAdd, wide }) => {
  const price = priceOf(size, frame);
  return (
    <article className={wide ? 'card is-wide' : 'card'}>
      <button type="button" className="tile" onClick={(e) => onOpen(product, e.currentTarget.querySelector('.framed'))} aria-label={`Ver ${product.title}`}>
        <Framed product={product} frame={frame} size={size} alt="" />
      </button>
      <h3>{product.title}</h3>
      <p>{line(product)}</p>
      <strong>{money(price)}</strong>
      <p>
        {INSTALLMENTS} cuotas de {money(price / INSTALLMENTS)}
      </p>
      <button type="button" className="btn btn-line" onClick={() => onAdd(product)} aria-label={`Agregar ${product.title}`}>
        Agregar
      </button>
    </article>
  );
};

interface Props {
  theme: Theme | null;
  query: string;
  size: Size;
  frame: FrameId;
  onTheme: (t: Theme | null) => void;
  onSize: (s: Size) => void;
  onFrame: (f: FrameId) => void;
  onClear: () => void;
  onOpen: (p: Product, from?: Element | null) => void;
  onAdd: (p: Product) => void;
}

export const Catalog: React.FC<Props> = ({ theme, query, size, frame, onTheme, onSize, onFrame, onClear, onOpen, onAdd }) => {
  const [tone, setTone] = useState<'color' | 'bn' | null>(null);
  const [shape, setShape] = useState<'vertical' | 'horizontal' | null>(null);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [theme, query, tone, shape]);

  // "autos" y "auto" encuentran lo mismo
  const words = plain(query).split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w));
  const found = PRODUCTS.filter((p) => {
    const text = plain(`${p.title} ${line(p)} ${p.theme} ${p.bw ? 'blanco y negro' : 'color'}`);
    return (
      (!theme || p.theme === theme) &&
      (!tone || p.bw === (tone === 'bn')) &&
      (!shape || isPortrait(p) === (shape === 'vertical')) &&
      words.every((w) => text.includes(w))
    );
  });
  const filtered = Boolean(theme || tone || shape || query.trim());
  const clear = () => {
    setTone(null);
    setShape(null);
    onClear();
  };
  const toggle = (label: string, on: boolean, act: () => void) => (
    <button key={label} type="button" className="chip" aria-pressed={on} onClick={act}>
      {label}
    </button>
  );

  return (
    <>
      <ul className="facts">
        <li>3 cuotas sin interés</li>
        <li>15% menos en efectivo</li>
        <li>Envíos a todo el país</li>
      </ul>
      <section className="section section-themes" aria-labelledby="themes-title">
        <h2 id="themes-title">¿Qué te gusta?</h2>
        <div className="themes">
          {THEMES.map((t) => (
            <button key={t} type="button" aria-pressed={t === theme} onClick={() => onTheme(t === theme ? null : t)}>
              <Cover product={findProduct(THEME_COVER[t]) ?? PRODUCTS[0]} />
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="section" id="cuadros" aria-labelledby="catalog-title">
        <div className="section-head">
          <h2 id="catalog-title">{theme ?? 'Elegí tu cuadro'}</h2>
          <div className="options">
            <div className="chips" role="group" aria-label="Lámina o cuadro">
              {toggle('Lámina sola', frame === 'lamina', () => onFrame('lamina'))}
              {toggle('Con marco y vidrio', frame !== 'lamina', () => onFrame('madera'))}
            </div>
            <div className="chips" role="group" aria-label="Medida en centímetros">
              {SIZES.map((s) => toggle(s.label, s.id === size.id, () => onSize(s)))}
            </div>
          </div>
        </div>
        <div className="filters">
          <div className="chips" role="group" aria-label="Filtrar">
            {toggle('Color', tone === 'color', () => setTone(tone === 'color' ? null : 'color'))}
            {toggle('Blanco y negro', tone === 'bn', () => setTone(tone === 'bn' ? null : 'bn'))}
            {toggle('Vertical', shape === 'vertical', () => setShape(shape === 'vertical' ? null : 'vertical'))}
            {toggle('Horizontal', shape === 'horizontal', () => setShape(shape === 'horizontal' ? null : 'horizontal'))}
          </div>
          <p role="status">
            {found.length} {found.length === 1 ? 'cuadro' : 'cuadros'}
          </p>
          {filtered && found.length > 0 && (
            <button type="button" className="link" onClick={clear}>
              Quitar filtros
            </button>
          )}
        </div>
        {found.length ? (
          <div className="grid">
            {found.slice(0, shown).map((p, i) => (
              <ProductCard key={p.id} product={p} size={size} frame={frame} onOpen={onOpen} onAdd={onAdd} wide={!filtered && WIDE.has(i % PAGE)} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No encontramos cuadros así. Probá con otra palabra o mirá todos.</p>
            <button type="button" className="btn btn-line" onClick={clear}>
              Ver todos
            </button>
          </div>
        )}
        {found.length > shown && (
          <button type="button" className="btn btn-line more" onClick={() => setShown(shown + PAGE)}>
            Ver más cuadros
          </button>
        )}
      </section>
    </>
  );
};
