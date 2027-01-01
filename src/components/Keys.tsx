import React, { useEffect, useRef, useState } from 'react';
import { FRAMES, FrameId, PRODUCTS, SIZES, Size, money } from '../data/catalog';
import { frameSrc } from '../lib/wood';
import { Framed } from './Photo';

/** Esquina real del marco, para elegir el color. */
export const Corner: React.FC<{ frame: FrameId }> = ({ frame }) => (
  <i className={`corner${frame === 'lamina' ? ' is-print' : ''}`} style={frame === 'lamina' ? undefined : { backgroundImage: `url(${frameSrc(frame)})` }} />
);

/** Medidas, cada una dibujada en proporción a las otras. */
export const SizeKeys: React.FC<{ size: Size; onSize: (s: Size) => void }> = ({ size, onSize }) => (
  <div className="sizes" role="group" aria-label="Medida en centímetros">
    {SIZES.map((s) => (
      <button key={s.id} type="button" className="chip size-key" aria-pressed={s.id === size.id} onClick={() => onSize(s)}>
        <i style={{ width: s.longCm * 0.3, height: s.shortCm * 0.3 }} />
        {s.label}
      </button>
    ))}
  </div>
);

interface PickerProps {
  size: Size;
  frame: FrameId;
  onSize: (s: Size) => void;
  onFrame: (f: FrameId) => void;
}

/** Los tres pasos de la lista: lámina o cuadro, color del marco y medida. */
export const Picker: React.FC<PickerProps> = ({ size, frame, onSize, onFrame }) => {
  const lastFrame = useRef<FrameId>('madera');
  if (frame !== 'lamina') lastFrame.current = frame;
  const sample = { product: PRODUCTS[0], size: SIZES[2], alt: '' };
  return (
    <div className="picker">
      <div>
        <h3>Cómo lo querés</h3>
        <div className="modes" role="group" aria-label="Lámina o cuadro">
          <button type="button" className="chip mode" aria-pressed={frame === 'lamina'} onClick={() => onFrame('lamina')}>
            <Framed {...sample} frame="lamina" />
            Lámina sola
          </button>
          <button type="button" className="chip mode" aria-pressed={frame !== 'lamina'} onClick={() => onFrame(lastFrame.current)}>
            <Framed {...sample} frame={lastFrame.current} />
            Con marco y vidrio
          </button>
        </div>
      </div>
      <div>
        <h3>Color del marco</h3>
        <div className="colors" role="group" aria-label="Color del marco">
          {FRAMES.filter((f) => f.id !== 'lamina').map((f) => (
            <button key={f.id} type="button" className="chip color-key" aria-label={f.label} aria-pressed={f.id === frame} onClick={() => onFrame(f.id)}>
              <Corner frame={f.id} />
              {f.label.replace('Marco ', '').replace(/^./, (c) => c.toUpperCase())}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3>Medida en centímetros</h3>
        <SizeKeys size={size} onSize={onSize} />
      </div>
    </div>
  );
};

/** Precio que cambia dígito por dígito, hacia arriba si sube y hacia abajo si baja. */
export const Price: React.FC<{ value: number }> = ({ value }) => {
  const last = useRef({ value, way: 0 });
  if (last.current.value !== value) last.current = { value, way: value > last.current.value ? 1 : -1 };
  const { way } = last.current;
  return (
    <strong>
      <span className="sr">{money(value)}</span>
      <span aria-hidden="true" className={`digits${way ? (way > 0 ? ' is-up' : ' is-down') : ''}`}>
        {[...money(value)].map((c, i) => (
          <i key={`${i}${c}`}>{c}</i>
        ))}
      </span>
    </strong>
  );
};

interface AddProps {
  className?: string;
  label?: string;
  done?: string;
  name?: string;
  onAdd: (button: HTMLElement) => void;
}

/** Botón de compra: se hunde y confirma con un tilde. */
export const AddButton: React.FC<AddProps> = ({ className = '', label = 'Agregar al carrito', done = 'Agregado', name, onAdd }) => {
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(t);
  }, [added]);
  return (
    <button
      type="button"
      className={`btn ${className}${added ? ' is-added' : ''}`}
      aria-label={name}
      onClick={(e) => {
        // El segundo clic de un doble clic no suma otro cuadro
        if (e.detail > 1) return;
        setAdded(added + 1);
        onAdd(e.currentTarget);
      }}
    >
      <span className="roll">
        <span>{label}</span>
        <span aria-hidden="true">
          <svg className="icon" viewBox="0 0 24 24">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
          {done}
        </span>
      </span>
    </button>
  );
};
