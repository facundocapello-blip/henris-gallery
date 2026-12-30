import React, { useState } from 'react';
import { CatalogCategory } from '../data/artworks';

interface HeaderProps {
  cartCount: number;
  activeCategory: CatalogCategory;
  onOpenCart: () => void;
  onNavigateCatalog: (category: CatalogCategory) => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  activeCategory,
  onOpenCart,
  onNavigateCatalog,
  onScrollToSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavCatalog = (category: CatalogCategory) => {
    setMobileMenuOpen(false);
    onNavigateCatalog(category);
  };

  const handleNavSection = (id: string) => {
    setMobileMenuOpen(false);
    onScrollToSection(id);
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          href="#inicio"
          className="brand-wordmark"
          onClick={(e) => {
            e.preventDefault();
            const reduce = window.matchMedia(
              '(prefers-reduced-motion: reduce)'
            ).matches;
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            setMobileMenuOpen(false);
          }}
        >
          HENRIS GALLERY
        </a>

        <nav className="primary-nav" aria-label="Navegación principal">
          <button
            type="button"
            className={`nav-link ${activeCategory === 'Todas' ? 'is-active' : ''}`}
            onClick={() => handleNavCatalog('Todas')}
          >
            Colecciones
          </button>
          <button
            type="button"
            className={`nav-link ${
              activeCategory === 'Dípticos' ? 'is-active' : ''
            }`}
            onClick={() => handleNavCatalog('Dípticos')}
          >
            Dípticos
          </button>
          <button
            type="button"
            className={`nav-link ${
              activeCategory === 'Gran Formato' ? 'is-active' : ''
            }`}
            onClick={() => handleNavCatalog('Gran Formato')}
          >
            Gran Formato
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleNavSection('enmarcado-a-medida')}
          >
            Enmarcado a Medida
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleNavSection('probalo-en-tu-pared')}
          >
            Probalo en tu Pared
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="cart-trigger"
            onClick={onOpenCart}
            aria-label={`Abrir carrito con ${cartCount} ${
              cartCount === 1 ? 'pieza' : 'piezas'
            }`}
          >
            <span>Carrito ({cartCount})</span>
          </button>

          <button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? 'Cerrar' : 'Menú'}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-nav-panel"
          aria-label="Navegación móvil"
        >
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => handleNavCatalog('Todas')}
          >
            <span>Colecciones</span>
            <span className="spec-mono">6 series</span>
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => handleNavCatalog('Dípticos')}
          >
            <span>Dípticos y Trípticos</span>
            <span className="spec-mono">Living 2,00–2,60 m</span>
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => handleNavCatalog('Gran Formato')}
          >
            <span>Gran Formato</span>
            <span className="spec-mono">+100 cm</span>
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => handleNavSection('enmarcado-a-medida')}
          >
            <span>Enmarcado a Medida</span>
            <span className="spec-mono">Cotizador taller</span>
          </button>
          <button
            type="button"
            className="mobile-nav-link"
            onClick={() => handleNavSection('probalo-en-tu-pared')}
          >
            <span>Probalo en tu Pared</span>
            <span className="spec-mono">Escala real</span>
          </button>
        </nav>
      )}
    </header>
  );
};
