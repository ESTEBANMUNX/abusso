import { useEffect, useRef } from 'react';
import type { Category } from '@/data/products';
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, finePointer } from '@/lib/gsap';
import { ProductCard, ProductRow } from './ProductCard';
import { Flat } from './Flat';

/** Título de sección: las letras suben desde una línea de corte. */
function SectionHead({ cat, tone = 'light' }: { cat: Category; tone?: 'light' | 'dark' }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      split = new SplitText(ref.current!, { type: 'words,chars', mask: 'chars' });
      gsap.from(split.chars, {
        yPercent: 105,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.028,
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
      });
    });
    return () => {
      ctx.revert();
      split?.revert();
    };
  }, []);
  return (
    <header className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
      <h2 ref={ref} className={`display [overflow-wrap:normal] ${cat.title.length > 12 ? 'text-[clamp(2.25rem,9.4vw,4.75rem)]' : 'text-[clamp(2.25rem,9.4vw,6rem)]'}`} style={{ color: 'var(--sec-fg)' }}>
        {cat.title}
      </h2>
      <div className="flex max-w-[38ch] flex-col gap-2 md:items-end md:text-right">
        <p className="text-[1.05rem] leading-snug" style={{ color: tone === 'light' ? 'color-mix(in srgb, var(--sec-fg) 80%, transparent)' : undefined }}>
          {cat.line}
        </p>
        <span className="label tnum" style={{ color: 'color-mix(in srgb, var(--sec-fg) 65%, transparent)' }}>
          {cat.soon ? 'Pregunta por DM' : `${cat.products.length} ${cat.products.length === 1 ? 'pieza' : 'piezas'}`}
        </span>
      </div>
    </header>
  );
}

function Shell({ cat, children, className = '', pad = true }: { cat: Category; children: React.ReactNode; className?: string; pad?: boolean }) {
  return (
    <section
      id={cat.id}
      data-bg={cat.bg}
      data-fg={cat.fg}
      aria-label={cat.title}
      className={`cat-section relative ${pad ? 'px-5 pt-32 pb-24 md:px-10 md:py-32' : ''} ${className}`}
      style={{ ['--sec-fg' as string]: cat.fg, color: cat.fg }}
    >
      {children}
    </section>
  );
}

/* 1 · Jeans: riel horizontal fijado al scroll */
function TrackSection({ cat }: { cat: Category }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = trackRef.current!;
      const distance = () => track.scrollWidth - window.innerWidth + 80;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: pinRef.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
      });
      tl.to(track, { x: () => -distance(), ease: 'none' }, 0);
      tl.fromTo(ghostRef.current, { xPercent: 10 }, { xPercent: -35, ease: 'none' }, 0);
      tl.from(track.querySelectorAll('.card-flat'), { rotate: -6, yPercent: 6, stagger: 0.08, ease: 'none' }, 0);
    });
    return () => mm.revert();
  }, []);
  return (
    <Shell cat={cat} pad={false}>
      <div ref={pinRef} className="relative overflow-hidden px-5 pt-32 pb-24 md:px-10 min-[900px]:flex min-[900px]:h-svh min-[900px]:flex-col min-[900px]:justify-center min-[900px]:pt-20 min-[900px]:pb-6">
        <div ref={ghostRef} aria-hidden className="display pointer-events-none absolute bottom-[-0.12em] left-0 text-[30vw] whitespace-nowrap opacity-[0.08] max-[899px]:hidden">
          Denim · Denim · Denim
        </div>
        <SectionHead cat={cat} />
        <div ref={trackRef} className="snap-row -mx-5 flex gap-5 overflow-x-auto px-5 pb-2 min-[900px]:mx-0 min-[900px]:overflow-visible min-[900px]:px-0">
          {cat.products.map((p) => (
            <ProductCard key={p.id} product={p} className="w-[78vw] max-w-[340px] shrink-0 min-[900px]:w-[min(25vw,330px)] min-[900px]:max-w-none" />
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* 2 · Gorras: entran girando sobre su eje y se inclinan con el cursor */
function FlipSection({ cat }: { cat: Category }) {
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = gsap.utils.toArray<HTMLElement>(gridRef.current!.children);
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.from(cards, {
          rotateY: -75,
          opacity: 0,
          transformOrigin: '0% 50%',
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: gridRef.current, start: 'top 80%', once: true },
        });
      }
    });
    const cleanups: (() => void)[] = [];
    if (finePointer() && !prefersReducedMotion()) {
      cards.forEach((card) => {
        const art = card.querySelector('.card-art')!;
        gsap.set(art, { transformPerspective: 700 });
        const rx = gsap.quickTo(art, 'rotateX', { duration: 0.5, ease: 'power3.out' });
        const ry = gsap.quickTo(art, 'rotateY', { duration: 0.5, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 30);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 22);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', leave);
        });
      });
    }
    return () => {
      ctx.revert();
      cleanups.forEach((f) => f());
    };
  }, []);
  return (
    <Shell cat={cat}>
      <SectionHead cat={cat} tone="dark" />
      <div ref={gridRef} className="grid grid-cols-1 gap-5 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-4">
        {cat.products.map((p) => (
          <div key={p.id} className="[transform-style:preserve-3d]">
            <ProductCard product={p} soon={cat.soon} className="h-full" />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* 3 · Bolsos: fichas que se apilan una encima de otra */
function StackSection({ cat }: { cat: Category }) {
  const pinRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray<HTMLElement>(cardsRef.current!.children);
      gsap.set(cards, { position: 'absolute', inset: 0 });
      gsap.set(cards.slice(1), { yPercent: 115 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: pinRef.current, start: 'top top', end: `+=${cards.length * 80}%`, pin: true, scrub: 0.7 },
      });
      cards.slice(1).forEach((card, i) => {
        tl.to(card, { yPercent: 0, ease: 'power2.inOut', duration: 1 }, i)
          .to(cards[i], { scale: 0.9, yPercent: -6, filter: 'brightness(0.72)', ease: 'power2.inOut', duration: 1 }, i);
        for (let k = 0; k < i; k++) tl.to(cards[k], { scale: 0.9 - (i - k) * 0.04, yPercent: -6 - (i - k) * 5, duration: 1, ease: 'power2.inOut' }, i);
      });
      tl.to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);
  return (
    <Shell cat={cat} pad={false}>
      <div ref={pinRef} className="px-5 pt-32 pb-24 md:flex md:h-svh md:flex-col md:px-10 md:pt-28 md:pb-10 max-md:[&_.stack-box]:h-auto">
        <SectionHead cat={cat} />
        <div ref={cardsRef} className="stack-box relative flex flex-col gap-5 md:mx-auto md:w-full md:max-w-[1000px] md:flex-1">
          {cat.products.map((p) => (
            <ProductRow key={p.id} product={p} className="md:h-full" />
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* 4 · Tracksuits: la lámina grande cambia de conjunto mientras bajas */
function SplitSection({ cat }: { cat: Category }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const arts = gsap.utils.toArray<HTMLElement>(stageRef.current!.querySelectorAll('.stage-art'));
      const blocks = gsap.utils.toArray<HTMLElement>(rootRef.current!.querySelectorAll('.split-block'));
      ScrollTrigger.create({ trigger: rootRef.current, start: 'top top', end: 'bottom bottom', pin: stageRef.current, pinSpacing: false });
      gsap.set(arts.slice(1), { autoAlpha: 0 });
      const show = (i: number) => {
        arts.forEach((a, k) => {
          gsap.to(a, {
            autoAlpha: k === i ? 1 : 0,
            scale: k === i ? 1 : 0.94,
            rotate: k === i ? 0 : k < i ? -4 : 4,
            filter: k === i ? 'blur(0px)' : 'blur(8px)',
            duration: 0.6,
            ease: 'expo.out',
            overwrite: true,
          });
        });
      };
      blocks.forEach((b, i) => ScrollTrigger.create({ trigger: b, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && show(i) }));
    });
    return () => mm.revert();
  }, []);
  return (
    <Shell cat={cat}>
      <SectionHead cat={cat} />
      <div ref={rootRef} className="relative grid gap-8 min-[900px]:grid-cols-2">
        <div className="max-[899px]:hidden">
          <div ref={stageRef} className="relative h-svh">
            <div className="graph-paper absolute inset-x-0 top-[12vh] bottom-[8vh] overflow-hidden rounded-[24px]">
              {cat.products.map((p) => (
                <div key={p.id} className="stage-art absolute inset-0 grid place-items-center p-8">
                  <Flat product={p} className="h-full max-h-[64vh] w-auto rounded-[14px] object-contain" />
                  <span className="label tnum absolute top-5 left-6">{p.code}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-6 min-[900px]:gap-0">
          {cat.products.map((p) => (
            <div key={p.id} className="split-block min-[900px]:flex min-[900px]:min-h-svh min-[900px]:items-center">
              <ProductCard product={p} className="w-full min-[900px]:[&_.card-art]:hidden" />
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* 5 · Chaquetas: columnas a distinta velocidad */
function ParallaxSection({ cat }: { cat: Category }) {
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cols = gsap.utils.toArray<HTMLElement>(gridRef.current!.children);
      const speeds = [60, -40, 110];
      cols.forEach((c, i) => {
        gsap.fromTo(c, { y: speeds[i % 3] }, { y: -speeds[i % 3], ease: 'none', scrollTrigger: { trigger: gridRef.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.from(gridRef.current!.querySelectorAll('.card-art'), {
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: gridRef.current, start: 'top 75%', once: true },
      });
    });
    return () => mm.revert();
  }, []);
  return (
    <Shell cat={cat} className="md:pb-48">
      <SectionHead cat={cat} />
      <div ref={gridRef} className={`grid gap-6 md:gap-8 ${cat.products.length === 2 ? 'md:mx-auto md:max-w-[880px] md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {cat.products.map((p) => (
          <ProductCard key={p.id} product={p} soon={cat.soon} />
        ))}
      </div>
    </Shell>
  );
}

/* 6 · Buzos: marquesina que reacciona a la velocidad del scroll */
function SwatchSection({ cat }: { cat: Category }) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tween = gsap.to(marqueeRef.current, { xPercent: -50, ease: 'none', duration: 18, repeat: -1 });
      ScrollTrigger.create({
        trigger: marqueeRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          const v = s.getVelocity() / 300;
          gsap.to(tween, { timeScale: gsap.utils.clamp(-6, 6, 1 + v * 0.6), duration: 0.2, overwrite: true });
          gsap.to(tween, { timeScale: s.direction, duration: 1.2, delay: 0.25, ease: 'power2.out' });
        },
      });
      gsap.from(gridRef.current!.children, {
        y: 80,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.07,
        scrollTrigger: { trigger: gridRef.current, start: 'top 82%', once: true },
      });
    });
    return () => ctx.revert();
  }, []);
  const word = 'Felpa pesada · Hombro caído · Capucha doble · ';
  return (
    <Shell cat={cat} pad={false} className="overflow-hidden py-24 md:py-32">
      <div className="overflow-hidden border-y-2 py-4" style={{ borderColor: 'var(--sec-fg)' }} aria-hidden>
        <div ref={marqueeRef} className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k} className="display pr-4 text-[clamp(2rem,6vw,4.5rem)] whitespace-nowrap">
              {word.repeat(3)}
            </span>
          ))}
        </div>
      </div>
      <div className="px-5 pt-20 md:px-10 md:pt-20">
        <SectionHead cat={cat} tone="dark" />
        <div ref={gridRef} className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${cat.products.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {cat.products.map((p) => (
            <ProductCard key={p.id} product={p} soon={cat.soon} />
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* 7 · Accesorios: fichas magnéticas */
function MagnetSection({ cat }: { cat: Category }) {
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = gsap.utils.toArray<HTMLElement>(gridRef.current!.children);
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.from(cards, {
          scale: 0.9,
          opacity: 0,
          duration: 0.9,
          ease: 'expo.out',
          stagger: { each: 0.06, from: 'center' },
          scrollTrigger: { trigger: gridRef.current, start: 'top 82%', once: true },
        });
      }
    });
    const cleanups: (() => void)[] = [];
    if (finePointer() && !prefersReducedMotion()) {
      cards.forEach((card) => {
        const art = card.querySelector('.card-flat');
        const x = gsap.quickTo(art, 'x', { duration: 0.6, ease: 'expo.out' });
        const y = gsap.quickTo(art, 'y', { duration: 0.6, ease: 'expo.out' });
        const r = art ? gsap.quickTo(art, 'rotate', { duration: 0.6, ease: 'power3.out' }) : null;
        const move = (e: PointerEvent) => {
          const b = card.getBoundingClientRect();
          const dx = (e.clientX - (b.left + b.width / 2)) / b.width;
          const dy = (e.clientY - (b.top + b.height / 2)) / b.height;
          x(dx * 26);
          y(dy * 26);
          r?.(dx * 14);
        };
        const leave = () => {
          x(0);
          y(0);
          r?.(0);
        };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', leave);
        });
      });
    }
    return () => {
      ctx.revert();
      cleanups.forEach((f) => f());
    };
  }, []);
  return (
    <Shell cat={cat}>
      <SectionHead cat={cat} tone="dark" />
      <div ref={gridRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cat.products.map((p) => (
          <ProductCard key={p.id} product={p} soon={cat.soon} />
        ))}
      </div>
    </Shell>
  );
}

export function CategorySection({ cat }: { cat: Category }) {
  switch (cat.layout) {
    case 'track': return <TrackSection cat={cat} />;
    case 'flip': return <FlipSection cat={cat} />;
    case 'stack': return <StackSection cat={cat} />;
    case 'split': return <SplitSection cat={cat} />;
    case 'parallax': return <ParallaxSection cat={cat} />;
    case 'swatch': return <SwatchSection cat={cat} />;
    default: return <MagnetSection cat={cat} />;
  }
}
