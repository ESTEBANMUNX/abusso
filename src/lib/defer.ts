import { useEffect } from 'react';
import { ScrollSmoother, ScrollTrigger } from './gsap';

/**
 * Cola de preparación diferida: las animaciones de secciones lejanas se montan
 * en tareas cortas (≤ 8 ms) después del primer render, en vez de una tarea larga
 * que bloquea la página al abrir. Se respeta el orden del DOM.
 */
type Job = () => void;
const queue: Job[] = [];
let scheduled = false;

function pump() {
  scheduled = false;
  const start = performance.now();
  while (queue.length && performance.now() - start < 8) queue.shift()!();
  if (queue.length) schedule();
  // Con scroll suave (escritorio) hay pines: recalcular cuando todo está montado.
  // En táctil no hay pines y recalcular mientras se desliza traba Safari.
  else if (ScrollSmoother.get()) ScrollTrigger.refresh();
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(pump, 0);
}

/** Versión imperativa: encola un trabajo y devuelve cómo cancelarlo/limpiarlo. */
export function defer(effect: () => void | (() => void)) {
  let cleanup: void | (() => void);
  let cancelled = false;
  const job: Job = () => {
    if (!cancelled) cleanup = effect();
  };
  queue.push(job);
  schedule();
  return () => {
    cancelled = true;
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
    if (typeof cleanup === 'function') cleanup();
  };
}

export function useDeferredEffect(effect: () => void | (() => void)) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => defer(effect), []);
}
