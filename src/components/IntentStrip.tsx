import React from 'react';
import { CatalogCategory } from '../data/artworks';

interface IntentStripProps {
  onSelectCategory: (category: CatalogCategory) => void;
  onScrollToCustomFraming: () => void;
}

export const IntentStrip: React.FC<IntentStripProps> = ({
  onSelectCategory,
  onScrollToCustomFraming,
}) => {
  return (
    <section
      className="intent-strip-section"
      aria-label="Accesos rápidos por intención de compra"
    >
      <div className="intent-strip-grid">
        <button
          type="button"
          className="intent-block"
          onClick={() => onSelectCategory('Dípticos')}
        >
          <h2 className="intent-title">Dípticos listos para living</h2>
          <p className="intent-desc">
            Proporción exacta para sillones de 2,00 a 2,60 m.
          </p>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={() => onSelectCategory('Gran Formato')}
        >
          <h2 className="intent-title">Gran formato (+100 cm)</h2>
          <p className="intent-desc">
            Presencia arquitectónica en una sola pieza.
          </p>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={() => onSelectCategory('Costa B&N')}
        >
          <h2 className="intent-title">Fotografía Costa B&amp;N</h2>
          <p className="intent-desc">
            Ediciones en papel algodón 310g sin reflejo.
          </p>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={onScrollToCustomFraming}
        >
          <h2 className="intent-title">Enmarcá tu obra</h2>
          <p className="intent-desc">
            Cotizá marcos a medida en Petiribí, Roble o Negro Mate.
          </p>
        </button>
      </div>
    </section>
  );
};
