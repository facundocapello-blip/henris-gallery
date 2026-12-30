import React, { useEffect, useRef, useState } from 'react';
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
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClickOutside);
    };
  }, [mobileMenuOpen]);

  const handleNavCatalog = (category: CatalogCategory) => {
    setMobileMenuOpen(false);
    onNavigateCatalog(category);
  };

  const handleNavSection = (id: string) => {
    setMobileMenuOpen(false);
    onScrollToSection(id);
  };

  return (
    <header ref={headerRef} className="site-header">
      <a href="#colecciones" className="skip-link">
        Ir al catálogo
      </a>
      <div className="header-inner">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            {mobileMenuOpen ? (
              <path d="M5 5l14 14M5 19L19 5" />
            ) : (
              <path d="M2 8h20M2 16h20" />
            )}
          </svg>
        </button>

        <a
          href="#inicio"
          className="brand-wordmark"
          onClick={(e) => {
            e.preventDefault();
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
            className={`nav-link ${activeCategory === 'Dípticos' ? 'is-active' : ''}`}
            onClick={() => handleNavCatalog('Dípticos')}
          >
            Dípticos
          </button>
          <button
            type="button"
            className={`nav-link ${activeCategory === 'Gran Formato' ? 'is-active' : ''}`}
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

        <button
          type="button"
          className="cart-trigger"
          aria-haspopup="dialog"
          aria-label={`Carrito (${cartCount})`}
          onClick={onOpenCart}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
            <path d="M3.5 7.2h17l.8 14.3H2.7ZM8.3 10V5.9a3.7 3.7 0 1 1 7.4 0V10" />
          </svg>
          <span className="cart-label-word">Carrito</span>
          <span className="cart-count-mono">({cartCount})</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="mobile-nav-drawer"
          aria-label="Navegación móvil"
        >
          <button type="button" onClick={() => handleNavCatalog('Todas')}>
            <span>Colecciones</span>
            <span className="spec-mono">06 series</span>
          </button>
          <button type="button" onClick={() => handleNavCatalog('Dípticos')}>
            <span>Dípticos y Trípticos</span>
            <span className="spec-mono">Living</span>
          </button>
          <button type="button" onClick={() => handleNavCatalog('Gran Formato')}>
            <span>Gran Formato</span>
            <span className="spec-mono">+100 cm</span>
          </button>
          <button type="button" onClick={() => handleNavSection('enmarcado-a-medida')}>
            <span>Enmarcado a Medida</span>
            <span className="spec-mono">Cotizador</span>
          </button>
          <button type="button" onClick={() => handleNavSection('probalo-en-tu-pared')}>
            <span>Probalo en tu Pared</span>
            <span className="spec-mono">Simulador</span>
          </button>
        </nav>
      )}
    </header>
  );
};
