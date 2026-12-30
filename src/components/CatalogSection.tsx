import React from 'react';
import {
  Artwork,
  CATALOG_CATEGORIES,
  CatalogCategory,
  calculateArtworkPrice,
  formatArs,
} from '../data/artworks';

interface CatalogSectionProps {
  artworks: Artwork[];
  activeCategory: CatalogCategory;
  onSelectCategory: (category: CatalogCategory) => void;
  onOpenArtwork: (artwork: Artwork) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  artworks,
  activeCategory,
  onSelectCategory,
  onOpenArtwork,
}) => {
  const filteredArtworks =
    activeCategory === 'Todas'
      ? artworks
      : artworks.filter((item) => item.categories.includes(activeCategory));

  /**
   * Ritmo editorial de máximo 3 columnas en desktop (nunca 4 columnas iguales):
   * - En 'Todas' (6 obras): [2 + 1], [1 + 2], [2 + 1]
   * - En filtros parciales: mantiene filas balanceadas de 3 columnas
   */
  const getSpanClass = (item: Artwork, index: number, total: number): string => {
    if (activeCategory === 'Todas') {
      return item.editorialLayout === 'featured' ? 'is-span-2' : 'is-span-1';
    }
    if (total === 2 || total === 3) {
      return index === 0 ? 'is-span-2' : 'is-span-1';
    }
    if (total === 4) {
      return index === 0 || index === 3 ? 'is-span-2' : 'is-span-1';
    }
    return 'is-span-1';
  };

  return (
    <section id="colecciones" className="wrap section-pad">
      <div className="section-head">
        <h2 className="section-title">
          Colecciones
          <sup aria-live="polite">
            ({String(filteredArtworks.length).padStart(2, '0')})
          </sup>
        </h2>

        <div
          className="filter-bar"
          role="group"
          aria-label="Filtrar obras por categoría"
        >
          {CATALOG_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className="filter-btn"
                aria-pressed={isActive}
                onClick={() => onSelectCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="editorial-grid">
        {filteredArtworks.map((artwork, index) => {
          const defaultSize =
            artwork.sizes.find((s) => s.id === artwork.defaultSizeId) ??
            artwork.sizes[0];
          const defaultPrice = calculateArtworkPrice(
            artwork,
            defaultSize,
            artwork.defaultFrameId,
            artwork.defaultGlassId
          );
          const spanClass = getSpanClass(artwork, index, filteredArtworks.length);
          const shareHref = `?obra=${encodeURIComponent(artwork.id)}`;

          return (
            <article key={artwork.id} className={`artwork-card ${spanClass}`}>
              <figure className="artwork-figure">
                <img
                  src={artwork.images.ambiente}
                  width={artwork.images.ambienteWidth}
                  height={artwork.images.ambienteHeight}
                  alt={`${artwork.title} — ${artwork.specLine}`}
                  loading="lazy"
                />
              </figure>

              <div className="artwork-meta">
                <div className="artwork-title-row">
                  <h3 className="artwork-title">
                    <a
                      href={shareHref}
                      className="artwork-card-link"
                      onClick={(e) => {
                        if (
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          onOpenArtwork(artwork);
                        }
                      }}
                    >
                      {artwork.title}
                    </a>
                  </h3>
                  <svg
                    className="artwork-arrow"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    aria-hidden="true"
                  >
                    <path d="M3 17 17 3M4 3h13v13" />
                  </svg>
                </div>

                <p className="spec-mono">{artwork.specLine}</p>
                <p className="artwork-price">
                  {formatArs(defaultPrice)}
                  {defaultSize.panels > 1 && <small> / set</small>}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
