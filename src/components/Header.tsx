import React from 'react';
import { LOGO_SRC } from '../data/catalog';

export type SectionId = 'cuadros' | 'pared' | 'enmarcado' | 'local';

const NAV: { id: SectionId; label: string }[] = [
  { id: 'cuadros', label: 'Cuadros' },
  { id: 'pared', label: 'Probalo en tu pared' },
  { id: 'enmarcado', label: 'Enmarcá lo tuyo' },
  { id: 'local', label: 'El local' },
];

interface Props {
  query: string;
  cartCount: number;
  onQuery: (value: string) => void;
  onSubmitQuery: () => void;
  onHome: () => void;
  onSection: (id: SectionId) => void;
  onOpenCart: () => void;
}

export const Header: React.FC<Props> = ({ query, cartCount, onQuery, onSubmitQuery, onHome, onSection, onOpenCart }) => (
  <>
    <div className="promo">
      <span>3 cuotas sin interés</span>
      <span>15% off en efectivo</span>
      <span>Envíos a todo el país</span>
    </div>
    <header className="top">
      <button type="button" className="logo" onClick={onHome} aria-label="Henris Gallery, inicio">
        <img src={LOGO_SRC} alt="Henris Gallery" />
      </button>
      <form
        role="search"
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitQuery();
        }}
      >
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M16 16l5 5" />
        </svg>
        <input
          type="search"
          aria-label="Buscar cuadros"
          placeholder="Buscar: mar, Maradona, autos"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </form>
      <button type="button" className="cart-button" onClick={onOpenCart}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8h16l-1 13H5zM8 8a4 4 0 018 0" />
        </svg>
        <span>Carrito</span>
        <b aria-label={`${cartCount} en el carrito`}>{cartCount}</b>
      </button>
    </header>
    <nav className="nav" aria-label="Secciones">
      {NAV.map((n) => (
        <button key={n.id} type="button" onClick={() => onSection(n.id)}>
          {n.label}
        </button>
      ))}
    </nav>
  </>
);
