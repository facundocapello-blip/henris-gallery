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
   * Ritmo editorial de máximo 3 columnas en desktop:
   * - En 'Todas' (6 piezas): [2 + 1], [1 + 2], [2 + 1] (suma exacta de 3 columnas por fila)
   * - En filtros parciales: si hay 2 piezas -> [2 + 1]; si hay 3 piezas -> [2 + 1] + [2]; etc.
   */
  const getSpanClass = (item: Artwork, index: number, total: number): string => {
    if (activeCategory === 'Todas') {
      return item.editorialLayout === 'featured' ? 'is-span-2' : 'is-span-1';
    }
    if (total === 2) {
      return index === 0 ? 'is-span-2' : 'is-span-1';
    }
    if (total === 3) {
      return index === 0 ? 'is-span-2' : 'is-span-1';
    }
    if (total === 4) {
      // [2 + 1] y [1 + 2]
      return index === 0 || index === 3 ? 'is-span-2' : 'is-span-1';
    }
    return item.editorialLayout === 'featured' ? 'is-span-2' : 'is-span-1';
  };

  return (
    <section id="colecciones" className="catalog-section">
      <div className="gallery-container">
        <div className="section-header">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="eyebrow-mono">
              CATÁLOGO CURADO · EDICIONES EN PAPEL HAHNEMÜHLE 310G
            </span>
            <h2 className="title-serif-lg">Obras y series enmarcadas</h2>
          </div>

          <div
            className="filter-bar"
            role="tablist"
            aria-label="Filtrar obras por categoría"
          >
            {CATALOG_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`filter-chip ${isActive ? 'is-active' : ''}`}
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
              defaultSize,
              artwork.defaultFrameId,
              artwork.defaultGlassId
            );
            const spanClass = getSpanClass(
              artwork,
              index,
              filteredArtworks.length
            );

            return (
              <article
                key={artwork.id}
                className={`artwork-entry ${spanClass}`}
                onClick={() => onOpenArtwork(artwork)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenArtwork(artwork);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Abrir ficha interactiva de ${artwork.title}`}
              >
                <figure className="artwork-figure">
                  <img
                    src={artwork.images.ambiente}
                    alt={`${artwork.title} — ${artwork.specLine}`}
                    loading="lazy"
                  />
                  <span className="artwork-badge">{artwork.badgeLabel}</span>
                </figure>

                <div className="artwork-meta">
                  <div className="artwork-meta-top">
                    <h3 className="artwork-title">{artwork.title}</h3>
                    <span className="price-mono">
                      {formatArs(defaultPrice)}
                    </span>
                  </div>
                  <div className="spec-mono">{artwork.specLine}</div>
                  <div className="artwork-action-hint">
                    Configurar medida, marco y proporción
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
