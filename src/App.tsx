import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Toaster } from 'sonner';
import { categories } from '@/data/products';
import { defer } from '@/lib/defer';
import { gsap, ScrollTrigger, ScrollSmoother, prefersReducedMotion, finePointer } from '@/lib/gsap';
import { CartDrawer, CartProvider } from '@/components/cart';
import { Lookbook } from '@/components/Lookbook';
import { CategorySection } from '@/components/Sections';
import { Footer, HowTo, Loader, Nav } from '@/components/Chrome';

function Ticker() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = gsap.to(ref.current, { xPercent: -50, ease: 'none', duration: 30, repeat: -1 });
    return () => {
      t.kill();
    };
  }, []);
  const line = categories.map((c) => c.title).join('   /   ') + '   /   ';
  return (
    <div className="cat-section overflow-hidden border-y-2 border-paper/80 bg-ink py-3 text-paper" data-bg="#0B0B0C" data-fg="#EDEEE9" aria-hidden>
      <div ref={ref} className="marquee-track">
        {[0, 1].map((k) => (
          <span key={k} className="label pr-6 text-[1rem] whitespace-nowrap [font-stretch:100%]">
            {line.repeat(3)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    // En pantallas táctiles (iPhone, navegador de Instagram) el scroll nativo es más fiable.
    const smoother =
      prefersReducedMotion() || !finePointer()
        ? null
        : ScrollSmoother.create({ wrapper: wrapperRef.current!, content: contentRef.current!, smooth: 1.4, effects: false });

    // ScrollSmoother mueve el contenido con transform dentro de un contenedor fijo.
    // Si el navegador enfoca un control, intenta desplazar ese contenedor y todo salta:
    // lo devolvemos a 0 y, con teclado, llevamos el scroll real hasta el control.
    const wrapper = wrapperRef.current!;
    const keepWrapperStill = () => {
      if (wrapper.scrollTop !== 0) wrapper.scrollTop = 0;
    };
    const noFocusScrollOnMouse = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (smoother && t.closest('button, [role="radio"]') && wrapper.contains(t)) e.preventDefault();
    };
    const followKeyboardFocus = (e: FocusEvent) => {
      keepWrapperStill();
      const t = e.target as HTMLElement;
      if (!smoother || !wrapper.contains(t)) return;
      const r = t.getBoundingClientRect();
      if (r.top < 90 || r.bottom > window.innerHeight - 20) smoother.scrollTo(t, false, 'center center');
    };
    wrapper.addEventListener('scroll', keepWrapperStill);
    wrapper.addEventListener('mousedown', noFocusScrollOnMouse);
    wrapper.addEventListener('focusin', followKeyboardFocus);

    // Recalcula posiciones cuando cambia el alto de la página (fuentes, carga completa).
    // En táctil (iPhone) NO se recalcula mientras se desliza: Safari frena el scroll y lo
    // devuelve atrás. Las fotos tienen proporción fija, así que no cambian el alto.
    if (!smoother) ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'DOMContentLoaded,load' });
    let pending = 0;
    const refresh = () => {
      window.clearTimeout(pending);
      pending = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    document.fonts.ready.then(refresh);
    const ro = smoother ? new ResizeObserver(refresh) : null;
    ro?.observe(contentRef.current!);
    return () => {
      smoother?.kill();
      window.clearTimeout(pending);
      ro?.disconnect();
      wrapper.removeEventListener('scroll', keepWrapperStill);
      wrapper.removeEventListener('mousedown', noFocusScrollOnMouse);
      wrapper.removeEventListener('focusin', followKeyboardFocus);
    };
  }, []);


  useEffect(() => {
    // Colores por sección: en una tarea aparte, después del primer render
    return defer(() => {
      const root = document.documentElement;
      const sections = gsap.utils.toArray<HTMLElement>('.cat-section');
      const paint = (bg: string, fg: string) => gsap.to(root, { '--bg': bg, '--fg': fg, duration: 0.7, ease: 'power2.out', overwrite: 'auto' });

      // El telón de color aparece cuando termina el lookbook
      const curtain = gsap.fromTo(
        curtainRef.current,
        { opacity: 0 },
        { opacity: 1, ease: 'none', scrollTrigger: { trigger: '[aria-label="Lookbook"]', start: 'bottom 90%', end: 'bottom 20%', scrub: true } }
      );

      const triggers = sections.map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (s) => {
            if (!s.isActive) return;
            paint(el.dataset.bg!, el.dataset.fg!);
            setActive(categories.some((c) => c.id === el.id) ? el.id : null);
          },
        })
      );
      const heroTrigger = ScrollTrigger.create({
        trigger: '[aria-label="Lookbook"]',
        start: 'top top',
        end: 'bottom 55%',
        onToggle: (s) => {
          if (!s.isActive) return;
          paint('#0B0B0C', '#EDEEE9');
          setActive(null);
        },
      });
      return () => {
        triggers.forEach((t) => t.kill());
        heroTrigger.kill();
        curtain.scrollTrigger?.kill();
      };
    });
  }, []);

  useEffect(() => {
    if (ready) ScrollTrigger.refresh();
  }, [ready]);

  return (
    <CartProvider>
      <Loader ready={ready} />
      {createPortal(
        <>
          <div ref={curtainRef} aria-hidden className="pointer-events-none fixed inset-0 z-[5] opacity-0" style={{ backgroundColor: 'var(--bg)' }} />
          <Nav active={active} />
          <CartDrawer />
          <Toaster position="bottom-center" toastOptions={{ style: { fontFamily: 'var(--font-sans)', borderRadius: 14 } }} />
        </>,
        document.body
      )}
      <div ref={wrapperRef} id="smooth-wrapper" className="relative z-20">
        <div ref={contentRef} id="smooth-content">
          <main id="top">
            <Lookbook onReady={onReady} />
            <Ticker />
            {categories.map((c) => (
              <CategorySection key={c.id} cat={c} />
            ))}
            <HowTo />
          </main>
          <Footer />
        </div>
      </div>
    </CartProvider>
  );
}
