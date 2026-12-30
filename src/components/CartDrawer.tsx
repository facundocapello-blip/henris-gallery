import React, { useEffect, useRef, useState } from 'react';
import {
  CASH_DISCOUNT,
  FrameId,
  INSTALLMENTS,
  findFrame,
  findProduct,
  findSize,
  money,
  priceOf,
  whatsappUrl,
} from '../data/catalog';
import { trackEvent } from '../lib/tracking';
import { Framed } from './Photo';

export interface CartItem {
  id: string;
  size: string;
  frame: FrameId;
  qty: number;
}

interface Props {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onQty: (index: number, qty: number) => void;
}

export const CartDrawer: React.FC<Props> = ({ open, items, onClose, onQty }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [delivery, setDelivery] = useState<'retiro' | 'envio'>('envio');
  const [payment, setPayment] = useState<'cuotas' | 'efectivo'>('cuotas');

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const rows = items.flatMap((item, index) => {
    const product = findProduct(item.id);
    const size = findSize(item.size);
    const frame = findFrame(item.frame);
    return product && size && frame ? [{ item, index, product, size, frame, total: item.qty * priceOf(size, frame.id) }] : [];
  });
  const list = rows.reduce((sum, r) => sum + r.total, 0);
  const total = payment === 'efectivo' ? list * (1 - CASH_DISCOUNT) : list;

  const message = [
    'Hola Henris, quiero hacer este pedido:',
    ...rows.map((r) => `- ${r.item.qty} × ${r.product.title}, ${r.size.label} cm, ${r.frame.label.toLowerCase()}: ${money(r.total)}`),
    `Pago: ${payment === 'efectivo' ? 'efectivo, con 15% de descuento' : `${INSTALLMENTS} cuotas sin interés`}`,
    `Entrega: ${delivery === 'retiro' ? 'retiro en Juncal 774' : 'envío a domicilio, a cotizar'}`,
    `Total sin envío: ${money(total)}`,
  ].join('\n');

  const choice = <T extends string>(name: string, value: T, current: T, set: (v: T) => void, label: string) => (
    <label className="radio">
      <input type="radio" name={name} checked={current === value} onChange={() => set(value)} />
      {label}
    </label>
  );

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby="cart-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="drawer-body">
        <header>
          <h2 id="cart-title">Tu carrito</h2>
          <button type="button" className="close" onClick={onClose} aria-label="Cerrar carrito">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>
        <div className="drawer-items">
          {rows.length === 0 && <p className="muted">Todavía no agregaste ningún cuadro.</p>}
          {rows.map(({ item, index, product, size, frame, total: rowTotal }) => (
            <div className="line" key={`${item.id}-${item.size}-${item.frame}`}>
              <span className="tile">
                <Framed product={product} frame={frame.id} size={size} alt="" />
              </span>
              <div>
                <h3>{product.title}</h3>
                <p className="muted">
                  {size.label} cm, {frame.label.toLowerCase()}
                </p>
                <div className="line-foot">
                  <span className="qty">
                    <button type="button" onClick={() => onQty(index, item.qty - 1)} aria-label={`Quitar un ${product.title}`}>
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => onQty(index, item.qty + 1)} aria-label={`Sumar un ${product.title}`}>
                      +
                    </button>
                  </span>
                  <b>{money(rowTotal)}</b>
                </div>
              </div>
            </div>
          ))}
          {rows.length > 0 && (
            <div className="choices">
              <fieldset>
                <legend>Entrega</legend>
                {choice('entrega', 'envio', delivery, setDelivery, 'Envío a domicilio')}
                {choice('entrega', 'retiro', delivery, setDelivery, 'Retiro en Juncal 774')}
              </fieldset>
              <fieldset>
                <legend>Pago</legend>
                {choice('pago', 'cuotas', payment, setPayment, '3 cuotas sin interés')}
                {choice('pago', 'efectivo', payment, setPayment, 'Efectivo, 15% menos')}
              </fieldset>
            </div>
          )}
        </div>
        <footer>
          {rows.length > 0 && (
            <>
              <div className="total">
                <span>Total</span>
                <b>{money(total)}</b>
              </div>
              <p className="muted">
                {payment === 'cuotas' && `${INSTALLMENTS} cuotas de ${money(total / INSTALLMENTS)}. `}
                {delivery === 'envio' && 'El envío se paga aparte.'}
              </p>
              <a
                className="btn btn-wide"
                href={whatsappUrl(message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('ContactWhatsApp', { source: 'carrito', value: total })}
              >
                Pedir por WhatsApp
              </a>
            </>
          )}
          <button type="button" className="btn btn-line btn-wide" onClick={onClose}>
            Seguir mirando
          </button>
        </footer>
      </div>
    </dialog>
  );
};
