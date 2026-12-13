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
