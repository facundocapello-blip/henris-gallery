import React from 'react';
import { ADDRESS, EMAIL, FAQ, HOURS, INSTAGRAM, MAP_URL, whatsappUrl } from '../data/catalog';
import { trackEvent } from '../lib/tracking';

const HELLO = whatsappUrl('Hola Henris, tengo una consulta: ');

export const StoreInfo: React.FC = () => (
  <section className="section store" id="local" aria-labelledby="store-title">
    <div className="store-card">
      <h2 id="store-title">Vení a verlos</h2>
      <p className="big">{ADDRESS}, Buenos Aires</p>
      {HOURS.map((h) => (
        <p key={h}>{h}</p>
      ))}
      <div className="store-actions">
        <a className="btn" href={MAP_URL} target="_blank" rel="noopener noreferrer">
          Cómo llegar
        </a>
        <a
          className="btn btn-line"
          href={HELLO}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('ContactWhatsApp', { source: 'local' })}
        >
          Escribir por WhatsApp
        </a>
      </div>
    </div>
    <div>
      <h2>Lo que todos preguntan</h2>
      <div className="faq">
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export const Footer: React.FC = () => (
  <footer className="footer">
    <p>Henris Gallery, {ADDRESS}, Buenos Aires</p>
    <p>
      <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
        Instagram
      </a>
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
    </p>
  </footer>
);

export const WhatsAppButton: React.FC = () => (
  <a
    className="wa"
    href={HELLO}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackEvent('ContactWhatsApp', { source: 'boton_flotante' })}
  >
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1z" />
    </svg>
    <span>WhatsApp</span>
  </a>
);
