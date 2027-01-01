const DURATION = 420;

/** La foto va hasta el carrito y recién ahí avisa. Sin foto a la vista o con movimiento reducido, avisa enseguida. */
export function fly(from: Element | null | undefined, arrive: () => void) {
  const to = document.querySelector('.cart-button .icon')?.getBoundingClientRect();
  const a = from?.getBoundingClientRect();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!from || !a || !to || reduced || a.bottom < 60 || a.top > innerHeight) {
    arrive();
    return;
  }
  const copy = from.cloneNode(true) as HTMLElement;
  copy.className = 'fly';
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(copy);
  const x = to.left + to.width / 2 - a.left - a.width / 2;
  const y = to.top + to.height / 2 - a.top - a.height / 2;
  const end = `translate(${x}px, ${y}px) scale(${24 / a.width})`;
  copy.animate([{ transform: 'none' }, { transform: end, opacity: 1, offset: 0.9 }, { transform: end, opacity: 0 }], {
    duration: DURATION,
    easing: 'cubic-bezier(.77, 0, .175, 1)',
    fill: 'forwards',
  });
  // Con reloj y no con el fin de la animación: el carrito abre aunque la pestaña esté en pausa
  setTimeout(() => {
    copy.remove();
    arrive();
  }, DURATION);
}
