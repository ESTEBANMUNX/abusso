import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, CustomEase);

CustomEase.create('cinematicSilk', '0.45, 0.05, 0.55, 0.95');
CustomEase.create('cinematicSmooth', '0.25, 0.1, 0.25, 1');
CustomEase.create('cinematicFlow', '0.33, 0, 0.2, 1');
CustomEase.create('cinematicLinear', '0.4, 0, 0.6, 1');

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Desplaza a un ancla respetando ScrollSmoother si está activo. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(el, true, 'top top');
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText };

/**
 * Entrada al aparecer en pantalla. Usa IntersectionObserver (posición real en pantalla),
 * no posiciones precalculadas de ScrollTrigger, así el contenido nunca se queda oculto
 * si el alto de la página cambia. Si ya está visible o arriba, no anima.
 * Además, un seguro: a los 2,5 s de entrar, todo queda en su estado final.
 */
export function reveal(
  targets: gsap.TweenTarget,
  trigger: Element | null,
  fromVars: gsap.TweenVars,
  toVars: gsap.TweenVars = {}
) {
  if (!trigger || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return () => {};
  const r = trigger.getBoundingClientRect();
  if (r.top < window.innerHeight * 0.9) return () => {};
  const tween = gsap.from(targets, { ...fromVars, ...toVars, paused: true });
  let safety = 0;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      tween.play();
      safety = window.setTimeout(() => tween.progress(1), 2500);
    },
    { rootMargin: '0px 0px -12% 0px' }
  );
  io.observe(trigger);
  return () => {
    io.disconnect();
    window.clearTimeout(safety);
    tween.revert();
  };
}
