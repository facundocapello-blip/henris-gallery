import { flushSync } from 'react-dom';

/** El cuadro tocado viaja hasta la ficha. Sin soporte o con movimiento reducido, el cambio es directo. */
export function travel(from: Element | null | undefined, change: () => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!(from instanceof HTMLElement) || !document.startViewTransition || reduced) {
    change();
    return;
  }
  const stage = document.querySelector<HTMLElement>('.stage .framed');
  if (stage) stage.style.viewTransitionName = 'none';
  from.style.viewTransitionName = 'cuadro';
  document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    flushSync(change);
    if (stage) stage.style.viewTransitionName = '';
  });
}
