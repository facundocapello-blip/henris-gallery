import React, { useEffect, useRef, useState } from 'react';
import {
  ARTWORKS,
  FrameOptionId,
  PRODUCTION_LEAD_TIME,
  buildWhatsAppUrl,
  calculateWallFootprint,
  formatArs,
} from '../data/artworks';
import { FramedArtworkPreview } from './FramedArtworkPreview';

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
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }
    const closeBtn = dialog.querySelector<HTMLElement>('.modal-close-btn');
    closeBtn?.focus();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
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
    `• Total obras/enmarcado: ${formatArs(finalTotalArs)}`,
    'Quedo atento para confirmar retiro en taller o envío asegurado a mi código postal.',
  ].join('\n');

  const renderThumbnail = (item: CartEntry) => {
    if (item.artworkConfig) {
      const art = ARTWORKS.find((a) => a.id === item.artworkConfig?.artworkId);
      const sz = art?.sizes.find((s) => s.id === item.artworkConfig?.sizeId);
      if (art && sz) {
        const fp = calculateWallFootprint(sz);
        const maxCm = Math.max(fp.totalSpanWidthCm, fp.unitExtHeightCm);
        const thumbPxPerCm = Math.min(0.85, Math.max(0.36, 68 / maxCm));
        return (
          <FramedArtworkPreview
            artwork={art}
            size={sz}
            frameId={item.artworkConfig.frameId}
            pxPerCm={thumbPxPerCm}
          />
        );
      }
    }

    if (item.customPreview) {
      const maxOuter = Math.max(
        item.customPreview.outerWidthCm,
        item.customPreview.outerHeightCm
      );
      const sc = 64 / maxOuter;
      const ow = item.customPreview.outerWidthCm * sc;
      const oh = item.customPreview.outerHeightCm * sc;
      const iw = item.customPreview.widthCm * sc;
      const ih = item.customPreview.heightCm * sc;
      return (
        <svg
          viewBox="0 0 76 92"
          style={{ width: '68px', height: '84px' }}
          aria-hidden="true"
        >
          <rect
            x={38 - ow / 2}
            y={46 - oh / 2}
            width={ow}
            height={oh}
            fill="#F2EFE9"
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
      aria-label="Resumen de pedido"
      onKeyDown={handleDialogKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <aside className="cart-drawer">
        <div className="modal-topbar">
          <div>
            <div className="title-serif-md">
              Orden de taller ({items.reduce((s, i) => s + i.quantity, 0)})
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
                padding: '28px 18px',
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ fontWeight: 500 }}>Tu orden está vacía</div>
              <p className="body-copy">
                Elegí una edición fotográfica del catálogo o cotizá un marco a
                medida para armar tu pedido de taller.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="cart-item-row">
                <div className="cart-item-preview-box">
                  {renderThumbnail(item)}
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px',
                    minWidth: 0,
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
                    <div className="spec-mono" style={{ marginTop: '4px' }}>
                      {item.specSummary}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        disabled={item.quantity <= 1}
                        aria-label={`Restar unidad de ${item.title}`}
                        onClick={() => onUpdateQty(item.key, -1)}
                      >
                        −
                      </button>
                      <span
                        className="spec-mono"
                        style={{
                          padding: '0 10px',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Sumar unidad de ${item.title}`}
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
                        className="cart-remove-btn"
                        aria-label={`Quitar ${item.title} del pedido`}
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
              padding: '18px 20px 22px',
              backgroundColor: 'var(--bg-secondary)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div className="option-grid-2">
              <button
                type="button"
                aria-pressed={paymentMode === 'transferencia'}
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
                aria-pressed={paymentMode === 'cuotas'}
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
                gap: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500 }}>
                  Total obras y enmarcado
                </div>
                <div className="spec-mono">{PRODUCTION_LEAD_TIME}</div>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '22px',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatArs(finalTotalArs)}
              </div>
            </div>

            <p className="spec-mono" style={{ margin: 0 }}>
              Sin cobro automático: al enviar confirmamos retiro sin cargo en
              CABA o costo de flete asegurado / cajón rígido MDF a tu localidad.
            </p>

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
    </dialog>
  );
};
