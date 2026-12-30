import React from 'react';
import { Artwork, HERO_MEDIA_SRC } from '../data/artworks';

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
    <section id="inicio" className="hero-section" aria-labelledby="hero-headline">
      <button
        type="button"
        className="hero-cover"
        aria-label={`Ver ficha de ${featuredDiptych.title}`}
        onClick={() => onOpenFeaturedArtwork(featuredDiptych)}
      >
        <img
          src={HERO_MEDIA_SRC}
          width={1536}
          height={1024}
          fetchPriority="high"
          alt="Díptico costero Serie Costa 01–02 enmarcado en caja de Petiribí macizo sobre sillón de lino natural"
        />
        <span className="hero-view-pill">
          Ver obra
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M3 17 17 3M4 3h13v13" />
          </svg>
        </span>
      </button>

      <div className="hero-intro">
        <p className="eyebrow eyebrow-oak">
          BUENOS AIRES · FINE ART &amp; TALLER DE ENMARCADO
        </p>

        <h1 id="hero-headline" className="hero-title">
          Escala, luz y oficio en <em>madera maciza.</em>
        </h1>

        <div className="hero-piece-meta">
          <strong>Serie Costa 01–02 (Díptico)</strong>
          <p>
            Papel 100% algodón 310g · Marco caja Petiribí 3 cm · 2 × 70×100 cm
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={onExploreCollections}
          >
            <span>Ver Colecciones</span>
            <svg viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M1 10h23m-7-7 7 7-7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onGoCustomFraming}
          >
            <span>Enmarcar a medida</span>
            <svg viewBox="0 0 26 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M1 10h23m-7-7 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};
