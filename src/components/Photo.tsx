import React from 'react';
import { FrameId, Product, Size, dimensions, findFrame, isPortrait, photoSrc } from '../data/catalog';

/* Las fotos de la tienda vienen centradas sobre un cuadrado blanco: acá se recorta ese margen. */
const inner = ({ box: [l, t, r, b] }: Product) => ({ l: l + 2, t: t + 2, w: r - l - 8, h: b - t - 8 });

interface CoverProps {
  product: Product;
  /** Ancho dividido alto de la caja que tiene que llenar. */
  ratio?: number;
  px?: 400 | 768;
  className?: string;
  style?: React.CSSProperties;
  skew?: number;
}

/** La foto llena toda la caja, recortando lo que sobra. */
export const Cover: React.FC<CoverProps> = ({ product, ratio = 1, px = 400, className = '', style, skew }) => {
  const { l, t, w, h } = inner(product);
  // Lado de la imagen cuadrada, tomando el alto de la caja como 1, y centro de la foto dentro de ella
  const side = Math.max(ratio / (w / 300), 1 / (h / 300));
  const cx = (l + w / 2) / 300;
  const cy = (t + h / 2) / 300;
  return (
    <span className={`cover ${className}`} style={style}>
      <img
        src={photoSrc(product, px)}
        alt=""
        loading="lazy"
        draggable={false}
        style={{
          width: `${(side / ratio) * 100}%`,
          height: `${side * 100}%`,
          left: `${(0.5 - (cx * side) / ratio) * 100}%`,
          top: `${(0.5 - cy * side) * 100}%`,
          transform: skew ? `skewX(${skew}deg)` : undefined,
          transformOrigin: `${cx * 100}% ${cy * 100}%`,
        }}
      />
    </span>
  );
};

interface FramedProps {
  product: Product;
  frame: FrameId;
  size: Size;
  px?: 400 | 768;
  alt?: string;
  eager?: boolean;
}

/** Cuadro armado: marco, paspartú si la medida lo lleva y foto entera. */
export const Framed: React.FC<FramedProps> = ({ product, frame, size, px = 400, alt = product.title, eager }) => {
  const { l, t, w, h } = inner(product);
  const portrait = isPortrait(product);
  return (
    <span className={`framed framed-${frame}${portrait ? ' is-portrait' : ''}${size.mat ? ' has-mat' : ''}`}>
      <span>
        <span className="crop" style={{ aspectRatio: `${w} / ${h}` }}>
          <img
            src={photoSrc(product, px)}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            draggable={false}
            style={{ width: `${(300 / w) * 100}%`, left: `${(-l / w) * 100}%`, top: `${(-t / h) * 100}%` }}
          />
        </span>
      </span>
    </span>
  );
};

/** Dibujo a escala: el lienzo mide 320 × 270 cm y el sillón, 220 cm de ancho. */
export const ScaleSketch: React.FC<{ product: Product; size: Size; frame: FrameId }> = ({ product, size, frame }) => {
  const { w, h } = dimensions(product, size);
  const top = Math.max(6, Math.min(182 - h, 100 - h / 2));
  const color = findFrame(frame)?.color;
  return (
    <div className="sketch" role="img" aria-label={`Cuadro de ${w} por ${h} centímetros sobre un sillón de 2,20 metros`}>
      <svg viewBox="0 0 320 270" aria-hidden="true">
        <path d="M0 262h320" stroke="currentColor" strokeWidth="2" />
        <g fill="#8d857a">
          <rect x="66" y="188" width="188" height="44" rx="6" />
          <rect x="50" y="205" width="24" height="48" rx="7" />
          <rect x="246" y="205" width="24" height="48" rx="7" />
        </g>
        <rect x="70" y="222" width="180" height="26" rx="5" fill="#aaa297" />
        <path d="M62 253v9M258 253v9" stroke="currentColor" strokeWidth="4" />
      </svg>
      <Cover
        product={product}
        ratio={w / h}
        style={{
          left: `${((160 - w / 2) / 320) * 100}%`,
          top: `${(top / 270) * 100}%`,
          width: `${(w / 320) * 100}%`,
          height: `${(h / 270) * 100}%`,
          border: color ? `3px solid ${frame === 'blanco' ? '#cfcac2' : color}` : undefined,
        }}
      />
    </div>
  );
};
