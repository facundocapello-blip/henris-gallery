import React from 'react';
import { CatalogCategory } from '../data/artworks';

interface IntentStripProps {
  onSelectCategory: (category: CatalogCategory) => void;
  onScrollToCustomFraming: () => void;
}

const ArrowNE = () => (
  <svg className="intent-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
    <path d="M3 17 17 3M4 3h13v13" />
  </svg>
);

export const IntentStrip: React.FC<IntentStripProps> = ({
  onSelectCategory,
  onScrollToCustomFraming,
}) => {
  return (
    <nav className="intent-strip" aria-label="Accesos por intención de compra">
      <button
        type="button"
        className="intent-card"
        onClick={() => onSelectCategory('Dípticos')}
      >
        <svg className="intent-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M2 9h19v30H2zM27 9h19v30H27zM5 12h13v24H5zM30 12h13v24H30z" />
        </svg>
        <span className="intent-copy">
          <span className="intent-title">Dípticos listos para living</span>
          <span className="intent-sub">Proporción exacta para sillones de 2,00 a 2,60 m</span>
        </span>
        <ArrowNE />
      </button>

      <button
        type="button"
        className="intent-card"
        onClick={() => onSelectCategory('Gran Formato')}
      >
        <svg className="intent-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M4 6h40v36H4zM10 35l26-22M10 25v10h10m6-22h10v10" />
        </svg>
        <span className="intent-copy">
          <span className="intent-title">Gran formato (+100 cm)</span>
          <span className="intent-sub">Presencia arquitectónica en una sola pieza</span>
        </span>
        <ArrowNE />
      </button>

      <button
        type="button"
        className="intent-card"
        onClick={() => onSelectCategory('Todas')}
      >
        <svg className="intent-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M3 7h42v34H3zM7 11h34v26H7zM7 31l10-10 11 10 6-6 7 6M21 37l7-6" />
          <circle cx="32" cy="18" r="3" />
        </svg>
        <span className="intent-copy">
          <span className="intent-title">Fotografía B&amp;N</span>
          <span className="intent-sub">Ediciones en papel algodón 310g sin reflejo</span>
        </span>
        <ArrowNE />
      </button>

      <button
        type="button"
        className="intent-card"
        onClick={onScrollToCustomFraming}
      >
        <svg className="intent-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          <path d="M4 5h40v14H18v24H4zM4 5l14 14M8 43V9h36M14 43V15h30M23 24h20M23 24v19" />
        </svg>
        <span className="intent-copy">
          <span className="intent-title">Enmarcá tu obra</span>
          <span className="intent-sub">Petiribí, Roble, Kiri y Negro Mate a medida</span>
        </span>
        <ArrowNE />
      </button>
    </nav>
  );
};
