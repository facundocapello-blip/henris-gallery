import React from 'react';
import { GALLERY_INSTAGRAM, buildWhatsAppUrl } from '../data/artworks';

export const Footer: React.FC = () => {
  const directContactUrl = buildWhatsAppUrl(
    'Hola Henris Gallery, escribo desde henrisgallery.com para hacer una consulta de obra / enmarcado.'
  );

  return (
    <footer className="site-footer">
      <div className="gallery-container">
        <div className="footer-grid">
          <div className="footer-col">
            <span className="eyebrow-mono">01 · TALLER Y RETIRO</span>
            <h3 className="title-serif-md">Buenos Aires — Cita Previa</h3>
            <p className="body-copy">
              Taller propio de carpintería y montaje de conservación en
              Chacarita / Palermo, CABA. Podés retirar tu obra terminada o
              acercarte con cita previa para ver muestras reales de Petiribí,
              Roble y papel de algodón 310g.
            </p>
            <span className="spec-mono">Lunes a Viernes · 10:00 a 18:30 hs</span>
          </div>

          <div className="footer-col">
            <span className="eyebrow-mono">02 · LOGÍSTICA NACIONAL</span>
            <h3 className="title-serif-md">
              Envíos a todo el país en cajón rígido
            </h3>
            <p className="body-copy">
              Para despachos al interior fabricamos un embalaje rígido de MDF a
              la medida exacta del pedido con protección interna de celda
              cerrada, esquineros reforzados y seguro de reposición total hasta
              tu puerta.
            </p>
            <span className="spec-mono">
              CABA / GBA con flete dedicado · Interior vía transporte asegurado
            </span>
          </div>

          <div className="footer-col">
            <span className="eyebrow-mono">03 · CONTACTO DIRECTO</span>
            <h3 className="title-serif-md">Asesoramiento y proyectos</h3>
            <p className="body-copy">
              Atención directa de taller para clientes particulares, estudios de
              arquitectura e interiorismo. Desarrollamos series a escala para
              obra residencial y hotelera.
            </p>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                paddingTop: '4px',
              }}
            >
              <a
                href={directContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spec-mono"
                style={{
                  color: 'var(--ink-primary)',
                  borderBottom: '1px solid var(--border-hairline)',
                  alignSelf: 'flex-start',
                  paddingBottom: '2px',
                }}
              >
                WhatsApp Taller Directo
              </a>
              <a
                href={GALLERY_INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="spec-mono"
                style={{
                  color: 'var(--ink-primary)',
                  borderBottom: '1px solid var(--border-hairline)',
                  alignSelf: 'flex-start',
                  paddingBottom: '2px',
                }}
              >
                Instagram · @henrisgallery
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="brand-wordmark" style={{ minHeight: 'auto' }}>
            HENRIS GALLERY
          </span>
          <span className="spec-mono">
            henrisgallery.com · Fotografía Fine Art &amp; Enmarcado de Oficio ·
            Buenos Aires, Argentina
          </span>
        </div>
      </div>
    </footer>
  );
};
