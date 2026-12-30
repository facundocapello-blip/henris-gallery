import React from 'react';
import {
  GALLERY_ADDRESS,
  GALLERY_EMAIL,
  GALLERY_INSTAGRAM,
  buildWhatsAppUrl,
} from '../data/artworks';
import { trackEvent } from '../lib/tracking';

export const Footer: React.FC = () => {
  const directContactUrl = buildWhatsAppUrl(
    'Hola Henris Gallery, quisiera consultar por una obra o un enmarcado a medida.'
  );

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <a href="#inicio" className="brand-wordmark">
              HENRIS GALLERY
            </a>
            <p>
              Fotografía Fine Art en papel 100% algodón 310g y taller propio de
              enmarcado de oficio a medida en Buenos Aires.
            </p>
          </div>

          <div>
            <h3>Entregas y envíos</h3>
            <p>
              Retiro en taller en Buenos Aires y envíos a todo el país en
              embalaje rígido fabricado a la medida de cada pedido.
            </p>
          </div>

          <div>
            <h3>Contacto directo</h3>
            <p>{GALLERY_ADDRESS}</p>
            <div className="footer-links">
              <a
                href={directContactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
                onClick={() => trackEvent('ContactWhatsApp', { source: 'footer' })}
              >
                WhatsApp ↗
              </a>
              <a href={`mailto:${GALLERY_EMAIL}`} className="footer-link">
                {GALLERY_EMAIL}
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© Henris Gallery · henrisgallery.com</span>
          <a
            href={GALLERY_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram @henrisgallery ↗
          </a>
          <a href="#inicio">Volver arriba ↑</a>
        </div>
      </div>
    </footer>
  );
};
