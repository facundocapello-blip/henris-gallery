import React, { useEffect, useRef, useState } from 'react';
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

export const Header: React.FC<Props> = ({ query, cartCount, onQuery, onSubmitQuery, onHome, onSection, onOpenCart }) => {
  /** En el celular, la búsqueda y las secciones se abren de a una. */
  const [panel, setPanel] = useState<'search' | 'menu' | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const nav = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (panel === 'menu') nav.current?.querySelector('button')?.focus();
  }, [panel]);
  // Tocar fuera del encabezado, o su fondo oscuro, cierra lo desplegado
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!panel) return;
    const close = (e: MouseEvent) => {
      if (e.target === top.current || !top.current?.contains(e.target as Node)) setPanel(null);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [panel]);
  const toggle = (next: 'search' | 'menu') => setPanel(panel === next ? null : next);

  return (
    <header
      ref={top}
      className="top"
      data-panel={panel ?? undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !panel) return;
        if (panel === 'menu') menuButton.current?.focus();
        setPanel(null);
      }}
      onBlur={(e) => {
        // Si el teclado sale del encabezado, lo desplegado se cierra
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPanel(null);
      }}
    >
      <button
        type="button"
        className="logo"
        onClick={() => {
          setPanel(null);
          onHome();
        }}
        aria-label="Henris Gallery, inicio"
      >
        <img src={LOGO_SRC} alt="Henris Gallery" />
      </button>
      <nav ref={nav} className="nav" id="secciones" aria-label="Secciones">
        {NAV.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              setPanel(null);
              onSection(n.id);
            }}
          >
            {n.label}
          </button>
        ))}
      </nav>
      <form
        role="search"
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          setPanel(null);
          onSubmitQuery();
        }}
      >
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M16 16l5 5" />
        </svg>
        <input
          ref={input}
          type="search"
          aria-label="Buscar cuadros"
          placeholder="Mar, Maradona, autos"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </form>
      <div className="top-actions">
        <button
          type="button"
          className="only-small"
          aria-label="Buscar"
          aria-expanded={panel === 'search'}
          onClick={() => {
            toggle('search');
            requestAnimationFrame(() => input.current?.focus());
          }}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16 16l5 5" />
          </svg>
        </button>
        <button type="button" className="cart-button" onClick={onOpenCart}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8h16l-1 13H5zM8 8a4 4 0 018 0" />
          </svg>
          <span>Carrito</span>
          <b key={cartCount} aria-label={`${cartCount} en el carrito`}>
            {cartCount}
          </b>
        </button>
        <button
          ref={menuButton}
          type="button"
          className="only-small"
          aria-label="Secciones"
          aria-controls="secciones"
          aria-expanded={panel === 'menu'}
          onClick={() => toggle('menu')}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d={panel === 'menu' ? 'M5 5l14 14M19 5L5 19' : 'M3 8h18M3 16h18'} />
          </svg>
        </button>
      </div>
    </header>
  );
};
