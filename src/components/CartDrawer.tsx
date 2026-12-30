import React, { useEffect, useState } from 'react';
import {
  PRODUCTION_LEAD_TIME,
  buildWhatsAppUrl,
  formatArs,
} from '../data/artworks';

export interface CartEntry {
  key: string;
  title: string;
  code: string;
  specSummary: string;
  thumbSrc: string;
  unitPriceArs: number;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
}) => {
  const [paymentMode, setPaymentMode] = useState<'transferencia' | 'cuotas'>(
    'transferencia'
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotalArs = items.reduce(
    (acc, item) => acc + item.unitPriceArs * item.quantity,
    0
  );
  const finalTotalArs =
    paymentMode === 'transferencia'
      ? Math.round((subtotalArs * 0.9) / 500) * 500
      : subtotalArs;

  const checkoutMessage = [
    'Hola Henris Gallery, quiero confirmar el siguiente pedido de galería / taller:',
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.title} (×${item.quantity}) — ${item.specSummary} — ${formatArs(
          item.unitPriceArs * item.quantity
        )}`
    ),
    '',
    `• Modalidad elegida: ${
      paymentMode === 'transferencia'
        ? 'Transferencia bancaria (-10%)'
        : '3 cuotas sin interés'
    }`,
    `• Total estimado: ${formatArs(finalTotalArs)}`,
    'Quedo atento para coordinar datos de facturación y envío / retiro en Buenos Aires.',
  ].join('\n');

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Resumen de pedido"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="cart-drawer">
        <div className="modal-topbar">
          <div>
            <span className="eyebrow-mono">ORDEN DE TALLER</span>
            <div className="title-serif-md">
              Pedido ({items.reduce((s, i) => s + i.quantity, 0)})
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            Cerrar
          </button>
        </div>

        <div className="cart-items-list">
          {items.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <span className="eyebrow-mono">SIN PIEZAS SELECCIONADAS</span>
              <p className="body-copy">
                Elegí una edición fotográfica del catálogo o configurá un marco
                a medida para armar tu orden de taller.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="cart-item-row">
                <img
                  src={item.thumbSrc}
                  alt={item.title}
                  className="cart-item-thumb"
                />
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.2rem',
                        fontWeight: 500,
                        lineHeight: 1.2,
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      className="spec-mono"
                      style={{ fontSize: '11px', marginTop: '4px' }}
                    >
                      {item.specSummary}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Restar unidad"
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        −
                      </button>
                      <span
                        className="spec-mono"
                        style={{ padding: '0 10px', color: 'var(--ink-primary)' }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Sumar unidad"
                        onClick={() => onUpdateQty(item.key, 1)}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div className="price-mono">
                        {formatArs(item.unitPriceArs * item.quantity)}
                      </div>
                      <button
                        type="button"
                        className="spec-mono"
                        style={{
                          fontSize: '10.5px',
                          textDecoration: 'underline',
                        }}
                        onClick={() => onRemoveItem(item.key)}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div
            style={{
              borderTop: '1px solid var(--border-hairline)',
              padding: '20px 24px 24px',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div className="option-grid-2">
              <button
                type="button"
                className={`option-tile ${
                  paymentMode === 'transferencia' ? 'is-selected' : ''
                }`}
                onClick={() => setPaymentMode('transferencia')}
              >
                <span className="option-tile-title">Transferencia (−10%)</span>
                <span className="option-tile-sub">Precio directo taller</span>
              </button>
              <button
                type="button"
                className={`option-tile ${
                  paymentMode === 'cuotas' ? 'is-selected' : ''
                }`}
                onClick={() => setPaymentMode('cuotas')}
              >
                <span className="option-tile-title">3 Cuotas sin interés</span>
                <span className="option-tile-sub">Tarjetas bancarias</span>
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <div>
                <span className="eyebrow-mono">TOTAL ORDEN</span>
                <div className="spec-mono" style={{ fontSize: '11px' }}>
                  {PRODUCTION_LEAD_TIME}
                </div>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '22px',
                  fontWeight: 500,
                }}
              >
                {formatArs(finalTotalArs)}
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(checkoutMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ width: '100%' }}
            >
              Finalizar pedido por WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
};
