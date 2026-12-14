import { useEffect, useRef, useState } from 'react';
import { useDeferredEffect } from '@/lib/defer';
import { categories, IG_PROFILE } from '@/data/products';
import { gsap, scrollToId, SplitText, prefersReducedMotion } from '@/lib/gsap';
import { useCart } from './cart';

function IconBag() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

const dateFmt = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', weekday: 'short', day: 'numeric', month: 'short' });
const dayText = () => dateFmt.format(new Date()).replace(/\./g, '');

/** Fecha de hoy en hora de Colombia; se actualiza sola si la página queda abierta a medianoche. */
function useToday() {
  const [text, setText] = useState(dayText);
  useEffect(() => {
    const id = setInterval(() => setText(dayText()), 60_000);
    return () => clearInterval(id);
  }, []);
  return text;
}

export function Nav({ active }: { active: string | null }) {
  const { count, setOpen, registerTarget, bump } = useCart();
  const btnRef = useRef<HTMLButtonElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => registerTarget(btnRef.current), [registerTarget]);

  // Al bajar, la palabra se recoge en un monograma y aparece la línea "ciudad · fecha".
  const [mono, setMono] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setMono(window.scrollY > 140);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  const today = useToday();

  // El botón "recibe" la prenda: pequeño golpe de escala.
  useEffect(() => {
    if (!bump || prefersReducedMotion()) return;
    gsap.fromTo(btnRef.current, { scale: 1.14 }, { scale: 1, duration: 0.4, ease: 'expo.out' });
    gsap.fromTo(countRef.current, { yPercent: -60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: 'power3.out' });
  }, [bump]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background-color] duration-300"
      style={{ color: 'var(--fg)', backgroundColor: active ? 'color-mix(in srgb, var(--bg) 88%, transparent)' : 'transparent' }}
    >
      <div className="flex h-16 items-center justify-between gap-4 px-5 md:h-[72px] md:px-10">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToId('top');
          }}
          className="logo flex items-center"
          data-mono={mono ? '' : undefined}
          aria-label="Abusso, ir al inicio"
        >
          <span className="display logo-word flex text-[1.6rem] tracking-[-0.04em]" aria-hidden>
            <span className="logo-a">A</span>
            <span className="logo-rest">busso</span>
          </span>
          <span className="label logo-place tnum whitespace-nowrap" aria-hidden>
            Tunja, Boyacá, CO · {today}
          </span>
        </a>
        <nav aria-label="Categorías" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {categories.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId(c.id);
                  }}
                  aria-current={active === c.id ? 'true' : undefined}
                  className="label relative block rounded-full px-3 py-2 transition-opacity duration-200 hover:opacity-100"
                  style={{ opacity: active === c.id ? 1 : 0.7 }}
                >
                  {c.nav ?? c.title}
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-1 h-[2px] origin-left bg-current transition-transform duration-300 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${active === c.id ? 1 : 0})` }}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={btnRef}
          type="button"
          onClick={() => setOpen(true)}
          className="btn border-2 border-current !min-h-[42px]"
          aria-label={`Abrir carrito, ${count} ${count === 1 ? 'pieza' : 'piezas'}`}
        >
          <IconBag />
          <span className="max-sm:hidden">Carrito</span>
          <span ref={countRef} className="tnum inline-block min-w-[1ch]">{count}</span>
        </button>
      </div>
      {/* Categorías en móvil: fila deslizable al pulgar */}
      <nav aria-label="Categorías" className="lg:hidden">
        <ul className="snap-row flex gap-1 overflow-x-auto px-3 pb-2">
          {categories.map((c) => (
            <li key={c.id} className="shrink-0">
              <a
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(c.id);
                }}
                aria-current={active === c.id ? 'true' : undefined}
                className="label block rounded-full border-[1.5px] px-3 py-1.5"
                style={{ borderColor: active === c.id ? 'currentColor' : 'transparent', opacity: active === c.id ? 1 : 0.75 }}
              >
                {c.nav ?? c.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Loader({ ready }: { ready: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const split = new SplitText(wordRef.current!, { type: 'chars', mask: 'chars' });
    gsap.from(split.chars, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.05 });
    return () => split.revert();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const reduce = prefersReducedMotion();
    const tl = gsap.timeline({ delay: 0.5, onComplete: () => setGone(true) });
    if (reduce) tl.to(rootRef.current, { opacity: 0, duration: 0.3 });
    else
      tl.to(wordRef.current, { yPercent: -40, opacity: 0, duration: 0.5, ease: 'power3.in' })
        .to(rootRef.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, '-=0.15');
    return () => {
      tl.kill();
    };
  }, [ready]);

  if (gone) return null;
  return (
    <div ref={rootRef} className="fixed inset-0 z-[10000] grid place-items-center bg-ink text-paper" style={{ clipPath: 'inset(0% 0% 0% 0%)' }} role="status" aria-label="Cargando Abusso">
      <div className="flex flex-col items-center gap-6">
        <div ref={wordRef} className="display text-[clamp(3rem,12vw,7rem)]">Abusso</div>
        <div className="h-px w-[100px] bg-paper animate-loader" />
      </div>
    </div>
  );
}

export function HowTo() {
  const steps = [
    ['Escoge', 'Elige la talla en cada prenda y pulsa «Agregar». El carrito guarda todo en este dispositivo.'],
    ['Envía', 'En el carrito, «Enviar pedido por Instagram» copia la lista con tallas y total, y abre el chat de @abusso__.'],
    ['Confirma', 'Pega el pedido en el DM. Por ahí acuerdas pago y entrega directamente con Abusso.'],
  ];
  return (
    <section id="como-comprar" data-bg="#0B0B0C" data-fg="#EDEEE9" className="cat-section px-5 py-28 md:px-10 md:py-36" aria-labelledby="como-comprar-t">
      <h2 id="como-comprar-t" className="display mb-14 text-[clamp(2.75rem,8vw,6rem)] text-paper">Cómo pedir</h2>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map(([t, d], i) => (
          <li key={t} className="border-t-2 border-paper/80 pt-6 text-paper">
            <span className="label tnum text-paper/60">Paso {i + 1}</span>
            <h3 className="mt-3 text-[2rem] leading-none font-[850] [font-stretch:115%] uppercase">{t}</h3>
            <p className="mt-4 max-w-[38ch] text-[1.05rem] leading-relaxed text-paper/75">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Footer() {
  const wordRef = useRef<HTMLDivElement>(null);
  useDeferredEffect(() => {
    if (prefersReducedMotion()) return;
    const split = new SplitText(wordRef.current!, { type: 'chars', mask: 'chars' });
    const t = gsap.from(split.chars, {
      yPercent: 100,
      ease: 'none',
      stagger: 0.06,
      scrollTrigger: { trigger: wordRef.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
    });
    return () => {
      t.scrollTrigger?.kill();
      t.kill();
      split.revert();
    };
  });
  return (
    <footer data-bg="#0B0B0C" data-fg="#EDEEE9" className="cat-section overflow-hidden px-5 pt-16 md:px-10" aria-label="Pie de página">
      <div className="flex flex-col gap-8 border-t-2 border-paper/80 pt-10 text-paper md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <a href={IG_PROFILE} target="_blank" rel="noopener" className="text-[1.6rem] font-[800] [font-stretch:110%] underline decoration-2 underline-offset-[6px] hover:opacity-80">
            @abusso__
          </a>
          <p className="max-w-[40ch] leading-relaxed text-paper/70">Pedidos, tallas y disponibilidad por DM en Instagram.</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10 gap-y-2">
          {categories.map((c) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(c.id);
                }}
                className="label text-paper/75 hover:text-paper"
              >
                {c.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="label tnum max-w-[30ch] text-paper/55">Hecho en Tunja, Boyacá, Colombia. Precios en pesos colombianos (COP). © {new Date().getFullYear()} Abusso.</p>
      </div>
      <div ref={wordRef} aria-hidden className="display mt-10 text-center text-[16.5vw] leading-[0.8] whitespace-nowrap text-paper select-none">
        Abusso
      </div>
    </footer>
  );
}
