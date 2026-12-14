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
 * Entrada al aparecer en pantalla, con IntersectionObserver (posición real en pantalla):
 * el contenido nunca se queda oculto aunque cambie el alto de la página.
 * Para no cargar la página al abrir, nada se prepara hasta que el elemento está
 * a una pantalla de distancia; ahí se oculta, y al entrar se anima.
 * Si ya quedó arriba (la página abrió más abajo), se deja visible sin animar.
 * Seguro: a los 2,5 s de entrar, todo queda en su estado final.
 */
export function reveal(
  targets: gsap.TweenTarget | (() => gsap.TweenTarget),
  trigger: Element | null,
  fromVars: gsap.TweenVars,
  onUndo?: () => void
) {
  if (!trigger || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return () => {};
  let tween: gsap.core.Tween | null = null;
  let safety = 0;
  let play: IntersectionObserver | null = null;
  const arm = new IntersectionObserver(
    (entries) => {
      const e = entries[entries.length - 1];
      if (e.boundingClientRect.bottom < 0) return arm.disconnect(); // ya pasó
      if (!e.isIntersecting) return;
      arm.disconnect();
      tween = gsap.from(typeof targets === 'function' ? targets() : targets, { ...fromVars, paused: true });
      play = new IntersectionObserver(
        (en) => {
          if (!en.some((x) => x.isIntersecting)) return;
          play!.disconnect();
          tween!.play();
          safety = window.setTimeout(() => tween!.progress(1), 2500);
        },
        { rootMargin: '0px 0px -12% 0px' }
      );
      play.observe(trigger);
    },
    { rootMargin: '0px 0px 100% 0px' }
  );
  arm.observe(trigger);
  return () => {
    arm.disconnect();
    play?.disconnect();
    window.clearTimeout(safety);
    tween?.revert();
    onUndo?.();
  };
}
