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
          <span className="intent-index">01 · PROPORCIÓN LIVING</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 className="intent-title">Dípticos listos para living</h2>
            <p className="intent-desc">
              Proporción exacta para sillones de 2,00 a 2,60 m.
            </p>
          </div>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={() => onSelectCategory('Gran Formato')}
        >
          <span className="intent-index">02 · ESCALA MAYOR</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 className="intent-title">Gran formato (+100 cm)</h2>
            <p className="intent-desc">
              Presencia arquitectónica en una sola pieza.
            </p>
          </div>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={() => onSelectCategory('Costa B&N')}
        >
          <span className="intent-index">03 · PAPEL ALGODÓN 310G</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 className="intent-title">Fotografía B&amp;N</h2>
            <p className="intent-desc">
              Ediciones en papel algodón 310g sin reflejo.
            </p>
          </div>
        </button>

        <button
          type="button"
          className="intent-block"
          onClick={onScrollToCustomFraming}
        >
          <span className="intent-index">04 · TALLER PROPIO</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 className="intent-title">Enmarcá tu obra</h2>
            <p className="intent-desc">
              Cotizá marcos a medida en Petiribí, Roble o Negro Mate.
            </p>
          </div>
        </button>
      </div>
    </section>
  );
};
