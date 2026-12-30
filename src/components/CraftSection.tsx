import React from 'react';
import { CRAFT_PAPER_SRC } from '../data/artworks';

export const CraftSection: React.FC = () => {
  return (
    <section id="oficio" className="craft-section section-pad" aria-label="Oficio y materiales">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title">
            Oficio y <em>materiales</em>
          </h2>
        </div>

        <div className="craft-grid">
          <article className="craft-card">
            <img
              src="./images/detalle-esquina-petiribi.webp"
              width={895}
              height={1120}
              loading="lazy"
              alt="Unión a 45 grados de marco caja en madera maciza de Petiribí"
            />
            <h3>
              <span>01 /</span>
              Madera maciza seleccionada
            </h3>
            <p className="body-copy">
              Petiribí y Roble estacionado con encastre a 45° y profundidad tipo
              caja de 3 cm para proyectar sombra propia sobre el muro.
            </p>
          </article>

          <article className="craft-card">
            <img
              src={CRAFT_PAPER_SRC}
              width={1536}
              height={1024}
              loading="lazy"
              alt="Detalle macro del borde y trama de copias en papel algodón 310g"
            />
            <h3>
              <span>02 /</span>
              Impresión Fine Art 310g
            </h3>
            <p className="body-copy">
              Papel 100% algodón libre de ácido con tintas pigmentadas de
              archivo; negros profundos sin brillo plástico ni amarilleo.
            </p>
          </article>

          <article className="craft-card">
            <img
              src="./images/detalle-esquina-negro-mate.webp"
              width={864}
              height={1152}
              loading="lazy"
              alt="Passepartout biselado libre de ácido en marco negro mate con vidrio de conservación"
            />
            <h3>
              <span>03 /</span>
              Passepartout y vidrio Museo
            </h3>
            <p className="body-copy">
              Corte biselado limpio que separa la copia del vidrio y opción
              antireflejo con filtro UV para ambientes muy luminosos.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
};
