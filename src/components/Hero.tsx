import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  DEFAULT_SIZE,
  FRAMES,
  FrameId,
  INSTALLMENTS,
  Product,
  SIZES,
  Size,
  findFrame,
  findProduct,
  money,
  priceOf,
} from '../data/catalog';
import { pieceLayout } from '../lib/wallExport';
import { boardSrc, frameSrc } from '../lib/wood';
import { Cover } from './Photo';

const PICKS = ['sunrise-in-greece', 'locked-out', 'porsche-9ii-iv', 'diego-maradona-iii', 'gustavo-cerati', 'balloon']
  .map(findProduct)
  .filter((p): p is Product => Boolean(p));

/** Paredes de 1536 × 1024: cuántos cm de ancho muestran (calculado por el mueble) y a qué alto empieza el mueble. */
const ROOMS = [
  { id: 'recibidor', label: 'Recibidor', src: './images/pared-vacia-consola.webp', cm: 305, shelf: 0.7 },
  { id: 'living', label: 'Living', src: './images/pared-living.webp', cm: 270, shelf: 0.71 },
  { id: 'dormitorio', label: 'Dormitorio', src: './images/pared-dormitorio.webp', cm: 250, shelf: 0.71 },
  { id: 'comedor', label: 'Comedor', src: './images/pared-comedor.webp', cm: 245, shelf: 0.71 },
];
const RATIO = 1536 / 1024;
/** Lo último que se eligió, para encontrarlo igual al volver de una ficha. */
let last: { product: Product; frame: FrameId; chosen: Size | null; light: number; room: (typeof ROOMS)[number] } | null = null;
const HEADER = 84;
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

interface Props {
  onOpen: (p: Product, from: Element | null, s: Size, f: FrameId) => void;
  onAdd: (p: Product, s: Size, f: FrameId) => void;
}

export const Hero: React.FC<Props> = ({ onOpen, onAdd }) => {
  const [product, setProduct] = useState(last?.product ?? PICKS[0]);
  const [frame, setFrame] = useState<FrameId>(last?.frame ?? 'madera');
  /** La medida que tocó la persona: no cambia sola aunque cambie la pantalla. */
  const [chosen, setChosen] = useState<Size | null>(last?.chosen ?? null);
  const [room, setRoom] = useState(last?.room ?? ROOMS[0]);
  /** 0 es la mañana y 1 la noche. */
  const [light, setLight] = useState(last?.light ?? 0.2);
  const [box, setBox] = useState({ w: 1440, h: 760, text: 300, narrow: false });
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const piece = useRef<HTMLButtonElement>(null);
  const intro = useRef(0);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () =>
      setBox({
        w: el.clientWidth,
        h: el.clientHeight,
        text: (text.current?.offsetTop ?? 0) + (text.current?.offsetHeight ?? 0),
        // El mismo corte que usa store.css
        narrow: matchMedia('(max-width: 820px)').matches,
      });
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    if (text.current) size.observe(text.current);
    // Mientras se ve la pared, el encabezado va transparente encima
    const root = document.documentElement;
    root.dataset.portada = '';
    const seen = new IntersectionObserver(([e]) => root.toggleAttribute('data-portada', e.isIntersecting), {
      rootMargin: `-${HEADER}px 0px 0px 0px`,
    });
    seen.observe(el);
    return () => {
      size.disconnect();
      seen.disconnect();
      root.removeAttribute('data-portada');
      root.removeAttribute('data-noche');
    };
  }, []);

  // Al entrar, amanece una sola vez
  useEffect(() => {
    if (last || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 1900);
      setLight(0.2 + 0.52 * (1 - t) ** 4);
      if (t < 1) intro.current = requestAnimationFrame(step);
    };
    intro.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(intro.current);
  }, []);

  useEffect(
    () => () => {
      last = now.current;
    },
    [],
  );
  const now = useRef(last);
  now.current = { product, frame, chosen, light, room };

  const night = ramp(light, 0.55, 0.85);
  const dusk = ramp(light, 0.25, 0.55) * (1 - night);
  const isNight = night > 0.35;
  useEffect(() => {
    document.documentElement.toggleAttribute('data-noche', isNight);
  }, [isNight]);

  // La pared llena el espacio; en pantallas anchas se acerca hacia la derecha para dejar lugar al título
  const { narrow } = box;
  const roomW = Math.max(box.w * (narrow ? 1 : 1.27), box.h * RATIO);
  const roomH = roomW / RATIO;
  const roomX = (box.w - roomW) * (narrow ? 0.55 : 1);
  const roomY = Math.max(box.h - roomH, Math.min(0, box.h - (narrow ? 92 : 104) - roomH * room.shelf));
  const scale = roomW / room.cm;
  const shelf = roomY + roomH * room.shelf;
  const top = narrow ? box.text + 14 : HEADER;
  const maxH = shelf - top - 22;
  const maxW = box.w * (narrow ? 0.86 : 0.46);

  const fits = SIZES.filter((s) => {
    const { w, h } = pieceLayout(product, s, frame);
    return h * scale <= maxH && w * scale <= maxW;
  });
  const size = chosen ?? (fits.includes(DEFAULT_SIZE) ? DEFAULT_SIZE : (fits[fits.length - 1] ?? SIZES[0]));
  const sizes = SIZES.filter((s) => s === size || fits.includes(s));
  const art = pieceLayout(product, size, frame);
  // Si la medida elegida no entra en esta pared, se achica el dibujo y no el pedido
  const k = Math.min(scale, maxH / art.h, maxW / art.w);
  const price = priceOf(size, frame);
  const color = findFrame(frame)?.color;
  const border = frame === 'lamina' ? 0 : Math.max(4, art.border * k);
  const mat = art.mat * k;

  const vars = {
    '--dusk': dusk,
    '--night': night,
    '--x': `${narrow ? 50 : 70}%`,
    '--y': `${top + maxH / 2}px`,
    '--lw': narrow ? '85%' : '34%',
    '--lh': narrow ? '40%' : '64%',
    '--ly': narrow ? '50px' : '-40px',
    '--sx': `${10 + dusk * 22 - night * 8}px`,
    '--sy': `${14 + night * 16}px`,
  } as React.CSSProperties;

  return (
    <section className="hero" aria-label="Elegí la foto y mirala en la pared">
      <div ref={stage} className="hero-stage" style={vars}>
        <img key={room.id} className="hero-room" src={room.src} alt="" draggable={false} style={{ width: roomW, height: roomH, left: roomX, top: roomY }} />
        <div className="hero-dusk" />
        <button
          ref={piece}
          type="button"
          className={`hero-piece${frame === 'lamina' ? '' : ' is-framed'}${mat ? ' has-mat' : ''}`}
          aria-label={`Ver la ficha de ${product.title}`}
          onClick={() => onOpen(product, piece.current, size, frame)}
          style={{
            width: art.w * k,
            height: art.h * k,
            padding: mat,
            borderWidth: border,
            borderColor: color ?? 'transparent',
            borderImage: frame === 'lamina' ? undefined : `url(${frameSrc(frame)}) 80 stretch`,
            background: mat ? '#fff' : color ?? undefined,
          }}
        >
          <Cover key={product.id} product={product} ratio={(art.w * k - 2 * (border + mat)) / (art.h * k - 2 * (border + mat))} px={768} />
        </button>
        <div className="hero-night" />
        <div className="hero-lamp" />
        <div ref={text} className="hero-text">
          <h1>Elegí la foto. Mirala en la pared.</h1>
        </div>
        <div className="hero-tools">
          <label className="hero-light">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
            </svg>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(light * 100)}
              aria-label="Luz del ambiente, de la mañana a la noche"
              aria-valuetext={night > 0.5 ? 'Noche' : light > 0.4 ? 'Tarde' : 'Mañana'}
              onChange={(e) => {
                cancelAnimationFrame(intro.current);
                setLight(Number(e.target.value) / 100);
              }}
            />
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 14.2A8.3 8.3 0 119.8 4a6.6 6.6 0 0010.2 10.2z" />
            </svg>
          </label>
          <label className="hero-place">
            <select
              aria-label="Ambiente"
              value={room.id}
              onChange={(e) => setRoom(ROOMS.find((r) => r.id === e.target.value) ?? ROOMS[0])}
            >
              {ROOMS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </label>
        </div>
      </div>

      <div className="hero-bar">
        <div className="hero-photos" role="group" aria-label="Foto">
          {PICKS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="thumb"
              aria-pressed={p.id === product.id}
              aria-label={p.title}
              onClick={() => setProduct(p)}
            >
              <Cover product={p} />
            </button>
          ))}
        </div>
        <div className="hero-frames" role="group" aria-label="Marco">
          {FRAMES.map((f) => (
            <button
              key={f.id}
              type="button"
              className="swatch"
              aria-pressed={f.id === frame}
              aria-label={f.label}
              title={f.label}
              onClick={() => setFrame(f.id)}
            >
              <i style={f.id === 'lamina' ? undefined : { background: `${f.color} url(${boardSrc(f.id)}) center / 120px` }} className={f.color ? '' : 'is-print'} />
            </button>
          ))}
        </div>
        <div className="hero-sizes" role="group" aria-label="Medida en centímetros">
          {sizes.map((s) => (
            <button key={s.id} type="button" className="chip" aria-pressed={s.id === size.id} onClick={() => setChosen(s)}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="hero-buy">
          <p aria-live="polite">
            <span>{product.title}</span>
            <span>
              {findFrame(frame)?.label}, {size.label} cm
            </span>
            <strong>{money(price)}</strong>
            <span>
              {INSTALLMENTS} cuotas de {money(price / INSTALLMENTS)}
            </span>
          </p>
          <button type="button" className="btn" onClick={() => onAdd(product, size, frame)}>
            Agregar al carrito
          </button>
        </div>
      </div>
    </section>
  );
};
