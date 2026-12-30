import React from 'react';
import { Artwork } from '../data/artworks';

interface HeroProps {
  featuredDiptych: Artwork;
  onExploreCollections: () => void;
  onGoCustomFraming: () => void;
  onOpenFeaturedArtwork: (artwork: Artwork) => void;
}

export const Hero: React.FC<HeroProps> = ({
  featuredDiptych,
  onExploreCollections,
  onGoCustomFraming,
  onOpenFeaturedArtwork,
}) => {
  return (
    <section id="inicio" className="hero-section" aria-label="Presentación curatorial">
      <div className="hero-grid">
        <div className="hero-media">
          <img
            src={featuredDiptych.images.ambiente}
            alt="Living minimalista con díptico Serie Costa 01–02 enmarcado en caja de Petiribí macizo a escala real"
            fetchPriority="high"
          />
          <div className="hero-media-caption">
            FIG. 01 — SERIE COSTA 01–02 · ESCALA REAL SOBRE SILLÓN 220 CM
          </div>
        </div>

        <div className="hero-curatorial">
          <div className="hero-copy-stack">
            <span className="eyebrow-mono">
              BUENOS AIRES · FINE ART &amp; TALLER DE ENMARCADO
            </span>

            <h1 className="title-serif-xl">
              Escala, luz y oficio en madera maciza.
            </h1>

            <p className="hero-lead">
              Fotografía de autor impresa en papel 100% algodón de 310g y
              enmarcada en nuestro taller de Buenos Aires con varillas
              estacionadas de Petiribí y Roble, encastre a 45° y vidrio de
              conservación.
            </p>

            <div className="hero-microficha">
              <span className="hero-microficha-label">Pieza en escena</span>
              <p className="hero-microficha-text">
                Serie Costa 01–02 (Díptico) · Papel Algodón 310g · Marco Caja
                Petiribí 3 cm · 2 × 70×100 cm
              </p>
              <button
                type="button"
                className="hero-microficha-link"
                onClick={() => onOpenFeaturedArtwork(featuredDiptych)}
              >
                Inspeccionar ficha y proporción
              </button>
            </div>
          </div>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn-primary"
              onClick={onExploreCollections}
            >
              Ver Colecciones
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={onGoCustomFraming}
            >
              Enmarcar a medida
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
