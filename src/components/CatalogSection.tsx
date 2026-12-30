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
   * - En filtros parciales: mantiene asimetría limpia sin huecos huérfanos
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
    return item.editorialLayout === 'featured' ? 'is-span-2' : 'is-span-1';
  };

  return (
    <section id="colecciones" className="catalog-section">
      <div className="gallery-container">
        <div className="section-header">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h2 className="title-serif-lg">Obras y series enmarcadas</h2>
            <p className="body-copy">
              Ediciones impresas sobre papel Hahnemühle 100% algodón de 310g y
              armadas a pedido en nuestro taller de Buenos Aires.
            </p>
          </div>

          <div
            className="filter-bar"
            role="group"
            aria-label="Filtrar catálogo por serie o escala"
          >
            {CATALOG_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              const label =
                cat === 'Dípticos'
                  ? 'Sets Dípticos'
                  : cat === 'Gran Formato'
                  ? 'Escala +100 cm'
                  : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  className={`filter-chip ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(cat)}
                >
                  {label}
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
            const specLine = artwork.defaultGlassId === 'float'
              ? artwork.specLine.replace(/Vidrio antireflejo/i, 'Vidrio Float 2 mm')
              : artwork.specLine;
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
            const shareHref = `?obra=${encodeURIComponent(artwork.id)}`;

            return (
              <article
                key={artwork.id}
                className={`artwork-entry ${spanClass}`}
              >
                <figure className="artwork-figure">
                  <img
                    src={artwork.images.ambiente}
                    alt={`${artwork.title} — ${specLine}`}
                    loading="lazy"
                  />
                  <span className="artwork-badge">{artwork.badgeLabel}</span>
                </figure>

                <div className="artwork-meta">
                  <div className="artwork-meta-top">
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
                    <span className="price-mono">
                      {formatArs(defaultPrice)}
                    </span>
                  </div>
                  <div className="spec-mono">{specLine}</div>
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
