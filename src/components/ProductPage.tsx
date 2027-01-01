import React, { useEffect, useRef } from 'react';
import {
  CASH_DISCOUNT,
  FAQ,
  FRAMES,
  FrameId,
  INSTALLMENTS,
  PRODUCTS,
  Product,
  SIZES,
  Size,
  line,
  money,
  priceOf,
  whatsappUrl,
} from '../data/catalog';
import { trackEvent } from '../lib/tracking';
import { ProductCard } from './Catalog';
import { Framed, ScaleSketch } from './Photo';

interface Props {
  product: Product;
  size: Size;
  frame: FrameId;
  onSize: (s: Size) => void;
  onFrame: (f: FrameId) => void;
  onBack: () => void;
  onOpen: (p: Product, from?: Element | null) => void;
  onAdd: (p: Product) => void;
  onTryOnWall: () => void;
}

export const ProductPage: React.FC<Props> = ({ product, size, frame, onSize, onFrame, onBack, onOpen, onAdd, onTryOnWall }) => {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [product.id]);

  const price = priceOf(size, frame);
  const related = [
    ...PRODUCTS.filter((p) => p.theme === product.theme && p.id !== product.id),
    ...PRODUCTS.filter((p) => p.theme !== product.theme),
  ].slice(0, 4);

  return (
    <>
      <button type="button" className="link back" onClick={onBack}>
        Volver a los cuadros
      </button>
      <div className="product">
        <div className="product-media">
          <div className="stage">
            <Framed product={product} frame={frame} size={size} px={768} eager />
          </div>
          <div className="scale">
            <div>
              <h2>{size.label} cm sobre un sillón de 2,20 m</h2>
              <p>Dibujo a escala.</p>
              <button type="button" className="link" onClick={onTryOnWall}>
                Probalo en tu pared
              </button>
            </div>
            <ScaleSketch product={product} size={size} frame={frame} />
          </div>
        </div>

        <div className="product-info">
          <div>
            <h1 ref={title} tabIndex={-1}>
              {product.title}
            </h1>
            <p className="muted">{line(product)}</p>
            {product.author && (
              <p className="muted">Edición limitada de 100, numerada y con certificado.</p>
            )}
          </div>

          <div>
            <h2>Marco</h2>
            <div className="frames" role="group" aria-label="Marco">
              {FRAMES.map((f) => (
                <button key={f.id} type="button" aria-pressed={f.id === frame} onClick={() => onFrame(f.id)}>
                  <span className="tile">
                    <Framed product={product} frame={f.id} size={size} alt="" />
                  </span>
                  {f.label}
                </button>
              ))}
            </div>
            <p className="note">¿Otro color? Decinos cuál al hacer el pedido.</p>
          </div>

          <div>
            <h2>Medida en centímetros</h2>
            <div className="sizes" role="group" aria-label="Medida en centímetros">
              {SIZES.map((s) => (
                <button key={s.id} type="button" className="chip" aria-pressed={s.id === size.id} onClick={() => onSize(s)}>
                  {s.label}
                </button>
              ))}
            </div>
            <p className="note">
              {size.mat && frame !== 'lamina' ? 'Esta medida viene con paspartú. ' : ''}
              ¿Necesitás otra?{' '}
              <a
                href={whatsappUrl(`Hola Henris, quiero ${product.title} en otra medida: `)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('ContactWhatsApp', { source: 'otra_medida', artwork: product.id })}
              >
                Pedila por WhatsApp
              </a>
            </p>
          </div>

          <div className="price" aria-live="polite">
            <strong>{money(price)}</strong>
            <p>
              {INSTALLMENTS} cuotas sin interés de {money(price / INSTALLMENTS)}
            </p>
            <p>
              En efectivo: <b>{money(price * (1 - CASH_DISCOUNT))}</b>
            </p>
          </div>

          <button type="button" className="btn btn-wide" onClick={() => onAdd(product)}>
            Agregar al carrito
          </button>

          <div className="faq">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <section className="section" aria-labelledby="related-title">
        <h2 id="related-title">También te puede gustar</h2>
        <div className="grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} size={size} frame={frame} onOpen={onOpen} onAdd={onAdd} />
          ))}
        </div>
      </section>
    </>
  );
};
