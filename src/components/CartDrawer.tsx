import React, { useEffect, useRef, useState } from 'react';
import {
  ARTWORKS,
  FrameOptionId,
  GALLERY_ADDRESS,
  PRODUCTION_LEAD_TIME,
  buildWhatsAppUrl,
  calculateWallFootprint,
  formatArs,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';
import { trackEvent } from '../lib/tracking';

export interface CartEntry {
  key: string;
  title: string;
  code: string;
  specSummary: string;
  unitPriceArs: number;
  quantity: number;
  artworkConfig?: {
    artworkId: string;
    sizeId: string;
    frameId: FrameOptionId;
    passepartoutCm?: number;
  };
  customPreview?: {
    widthCm: number;
    heightCm: number;
    outerWidthCm: number;
    outerHeightCm: number;
    woodHex: string;
  };
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onRestoreItem: (entry: CartEntry) => void;
}

const DELIVERY_OPTIONS = [
  'Envío rígido a Buenos Aires (CABA / GBA)',
  'Envío rígido asegurado al resto del país',
  `Retiro en taller (${GALLERY_ADDRESS})`,
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onRestoreItem,
}) => {
  const [deliveryIdx, setDeliveryIdx] = useState<number>(0);
  const [lastRemoved, setLastRemoved] = useState<CartEntry | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    setLastRemoved(null);
    if (!dialog.open) {
      dialog.showModal();
    }
    const closeBtn = dialog.querySelector<HTMLElement>('.modal-close-btn');
    closeBtn?.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [isOpen]);

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!isOpen) return null;

  const subtotalArs = items.reduce(
    (acc, item) => acc + item.unitPriceArs * item.quantity,
    0
  );
  const isShipping = deliveryIdx !== 2;

  const checkoutMessage = [
    'Hola Henris Gallery, quiero confirmar el siguiente pedido:',
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.quantity} × ${item.title} — ${item.specSummary} — ${formatArs(
          item.unitPriceArs * item.quantity
        )}`
    ),
    '',
    `• Subtotal obras/enmarcado: ${formatArs(subtotalArs)}`,
    `• Entrega: ${DELIVERY_OPTIONS[deliveryIdx]}`,
    `• Plazo estimado: ${PRODUCTION_LEAD_TIME}`,
    'Quedo atento para confirmar disponibilidad, medios de pago y coordinación de entrega.',
  ].join('\n');

  const renderThumbnail = (item: CartEntry) => {
    if (item.artworkConfig) {
      const art = ARTWORKS.find((a) => a.id === item.artworkConfig?.artworkId);
      const sz = art?.sizes.find((s) => s.id === item.artworkConfig?.sizeId);
      if (art && sz) {
        const fp = calculateWallFootprint(sz);
        const maxCm = Math.max(fp.totalSpanWidthCm, fp.unitExtHeightCm);
        const pxPerCm = Math.min(0.8, Math.max(0.32, 64 / maxCm));
        return (
          <FramedArtworkPreview
            artwork={art}
            size={sz}
            frameId={item.artworkConfig.frameId}
            passepartoutOverrideCm={item.artworkConfig.passepartoutCm}
            pxPerCm={pxPerCm}
          />
        );
      }
    }

    if (item.customPreview) {
      const maxOuter = Math.max(
        item.customPreview.outerWidthCm,
        item.customPreview.outerHeightCm
      );
      const sc = 62 / maxOuter;
      const ow = item.customPreview.outerWidthCm * sc;
      const oh = item.customPreview.outerHeightCm * sc;
      const iw = item.customPreview.widthCm * sc;
      const ih = item.customPreview.heightCm * sc;
      return (
        <svg viewBox="0 0 76 92" width="66" height="80" aria-hidden="true">
          <rect
            x={38 - ow / 2}
            y={46 - oh / 2}
            width={ow}
            height={oh}
            fill="#F9F7F2"
            stroke={item.customPreview.woodHex}
            strokeWidth="4"
          />
          <rect
            x={38 - iw / 2}
            y={46 - ih / 2}
            width={iw}
            height={ih}
            fill="#DAD4C8"
            stroke="#9B9488"
            strokeWidth="0.8"
          />
        </svg>
      );
    }

    return null;
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-dialog cart-dialog"
      aria-labelledby="cart-drawer-title"
      onKeyDown={handleDialogKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="cart-wrap">
        <div className="dialog-head">
          <h2 id="cart-drawer-title" style={{ fontSize: '30px' }}>
            Carrito
          </h2>
          <button
            type="button"
            className="icon-btn modal-close-btn"
            aria-label="Cerrar carrito"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="m4 4 16 16M4 20 20 4" />
            </svg>
          </button>
        </div>

        <div className="cart-items-scroll">
          {lastRemoved && (
            <div className="cart-undo-bar" role="status" aria-live="polite">
              <span>Se quitó «{lastRemoved.title}».</span>
              <button
                type="button"
                className="text-link"
                style={{ minHeight: '44px' }}
                onClick={() => {
                  onRestoreItem(lastRemoved);
                  setLastRemoved(null);
                }}
              >
                Deshacer
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div style={{ padding: '48px 0' }}>
              <h3 style={{ fontSize: '28px', marginBottom: '12px' }}>
                Tu carrito está vacío.
              </h3>
              <p className="body-copy">
                Elegí una obra de la colección para configurar su medida, madera
                y proporción sobre tu ambiente.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <article key={item.key} className="cart-item-row">
                <div className="cart-thumb-box">{renderThumbnail(item)}</div>
                <div>
                  <h3 className="cart-item-title">{item.title}</h3>
                  <p className="spec-mono">{item.specSummary}</p>
                  <p className="cart-item-price">
                    {formatArs(item.unitPriceArs * item.quantity)}
                  </p>
                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        aria-label={`Restar una unidad de ${item.title}`}
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        disabled={item.quantity >= 99}
                        aria-label={`Sumar una unidad de ${item.title}`}
                        onClick={() => onUpdateQty(item.key, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-link"
                      aria-label={`Quitar ${item.title}`}
                      onClick={() => {
                        setLastRemoved(item);
                        onRemoveItem(item.key);
                      }}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="cart-footer">
          {items.length > 0 && (
            <>
              <label>
                <span className="field-label">Modalidad de entrega</span>
                <select
                  className="select-field"
                  value={deliveryIdx}
                  onChange={(e) => setDeliveryIdx(Number(e.target.value))}
                >
                  {DELIVERY_OPTIONS.map((opt, idx) => (
                    <option key={opt} value={idx}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <p className="spec-mono">
                {isShipping
                  ? 'Embalaje rígido a medida. El traslado se cotiza según código postal.'
                  : 'Sin cargo. Coordinamos horario de retiro por WhatsApp.'}
              </p>

              <div className="cart-total-row">
                <span className="eyebrow">Subtotal</span>
                <span aria-live="polite">{formatArs(subtotalArs)}</span>
              </div>

              <a
                href={buildWhatsAppUrl(checkoutMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                onClick={() =>
                  trackEvent('ContactWhatsApp', {
                    source: 'cart_checkout',
                    value: subtotalArs,
                    items: items.length,
                  })
                }
              >
                <span>Finalizar pedido por WhatsApp</span>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M3 17 17 3M4 3h13v13" />
                </svg>
              </a>

              <p className="spec-mono">
                El taller confirma valores, medios de pago y plazo ({PRODUCTION_LEAD_TIME}) antes de abonar.
              </p>
            </>
          )}

          <button
            type="button"
            className="text-link"
            style={{ alignSelf: 'center' }}
            onClick={onClose}
          >
            Seguir viendo obras
          </button>
        </div>
      </div>
    </dialog>
  );
};
