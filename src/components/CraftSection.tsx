import React from 'react';

export const CraftSection: React.FC = () => {
  return (
    <section id="oficio" className="craft-section" aria-label="Oficio y materiales">
      <div className="gallery-container">
        <div className="craft-intro">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span className="eyebrow-mono">
              ESTÁNDAR DE CONSERVACIÓN · CARPINTERÍA Y LABORATORIO PROPIO
            </span>
            <h2 className="title-serif-lg">
              Materiales declarados por nombre, gramaje y corte.
            </h2>
          </div>
          <p className="body-copy">
            Cada pieza sale armada de nuestro taller en Buenos Aires: no usamos
            foliados sintéticos, acrílicos finos que se arquean ni impresiones
            láser sobre papel satinado comercial.
          </p>
        </div>

        <div className="craft-photo-strip">
          <div className="craft-macro-frame">
            <img
              src="./images/detalle-esquina-roble.jpg"
              alt="Detalle a 45 grados de marco caja en madera maciza con passepartout biselado de algodón"
              loading="lazy"
            />
          </div>
          <div className="craft-macro-frame">
            <img
              src="./images/detalle-esquina-negro-mate.jpg"
              alt="Detalle a 45 grados de varilla chata negro mate laqueada a poro cerrado sobre muro mineral"
              loading="lazy"
            />
          </div>
        </div>

        <div className="craft-columns">
          <article className="craft-column">
            <span className="craft-col-number">
              01 / Madera Maciza Seleccionada
            </span>
            <h3 className="craft-col-title">
              Petiribí y Roble estacionado en perfil caja
            </h3>
            <p className="body-copy">
              Petiribí y Roble estacionado, encastre a 45° reforzado con espiga
              interna y profundidad tipo caja de 3 cm para proyectar sombra
              propia sobre el muro. Terminación a la cera natural mate que deja
              respirar el poro.
            </p>
          </article>

          <article className="craft-column">
            <span className="craft-col-number">
              02 / Impresión Fine Art 310g
            </span>
            <h3 className="craft-col-title">
              Algodón 100% libre de ácido y tintas minerales
            </h3>
            <p className="body-copy">
              Papel 100% algodón libre de ácido con tintas pigmentadas de
              archivo; negros profundos sin brillo plástico y estabilidad tonal
              superior a 80 años en condiciones normales de interior.
            </p>
          </article>

          <article className="craft-column">
            <span className="craft-col-number">
              03 / Passepartout y Vidrio Museo
            </span>
            <h3 className="craft-col-title">
              Cámara libre de contacto y filtro antireflejo
            </h3>
            <p className="body-copy">
              Corte biselado limpio que separa físicamente la obra del vidrio
              evitando adherencias por humedad, y opción antireflejo de museo
              con filtro UV para ambientes muy luminosos o frente a ventanales.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
};
