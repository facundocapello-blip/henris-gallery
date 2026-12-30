import React from 'react';
import { Product, findProduct } from '../data/catalog';
import { Cover } from './Photo';

const [stairs, wall, diego] = ['meaning-of-life', 'locked-out', 'diego-maradona-iii'].map(findProduct);

const Room: React.FC<{ title: string; items: Product[]; onOpen: (p: Product) => void; children: React.ReactNode }> = ({
  title,
  items,
  onOpen,
  children,
}) => (
  <article className="idea">
    <div className="room">
      <div>{children}</div>
    </div>
    <h3>{title}</h3>
    <p>
      {items.map((p) => (
        <button key={p.id} type="button" className="link" onClick={() => onOpen(p)}>
          {p.title}
        </button>
      ))}
    </p>
  </article>
);

/** Fotos de ambiente propias, con cuadros del catálogo puestos adentro de los marcos. */
export const Ideas: React.FC<{ onOpen: (p: Product) => void }> = ({ onOpen }) => {
  if (!stairs || !wall || !diego) return null;
  return (
    <section className="section" aria-labelledby="ideas-title">
      <h2 id="ideas-title">Ideas para tu casa</h2>
      <div className="ideas">
        <Room title="Dos cuadros sobre el sillón" items={[stairs, wall]} onOpen={onOpen}>
          <img src="./images/ambiente-living.webp" alt="Living con dos cuadros sobre un sillón claro" loading="lazy" />
          <Cover product={stairs} ratio={0.67} style={{ left: '29.2%', top: '25.1%', width: '23.7%', height: '28.1%' }} />
          <Cover product={wall} ratio={0.67} style={{ left: '64.4%', top: '25.1%', width: '23.5%', height: '28%' }} />
        </Room>
        <Room title="Uno grande, apoyado en el piso" items={[diego]} onOpen={onOpen}>
          <img src="./images/ambiente-piso.webp" alt="Cuadro grande apoyado en el piso contra la pared" loading="lazy" />
          <Cover
            product={diego}
            ratio={0.61}
            skew={2.6}
            style={{
              left: '26.2%',
              top: '29.6%',
              width: '38.5%',
              height: '50.7%',
              clipPath: 'polygon(0 0, 92.4% 1.6%, 100% 92.8%, 7.3% 100%)',
            }}
          />
        </Room>
      </div>
    </section>
  );
};
