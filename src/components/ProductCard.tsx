import { useId, useRef, useState } from 'react';
import { formatCOP, IG_DM, type Product } from '@/data/products';
import { Flat } from './Flat';
import { useCart } from './cart';

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/** Talla + botón de agregar. La talla única se selecciona sola. */
export function AddControls({ product, artRef }: { product: Product; artRef: React.RefObject<Element | null> }) {
  const { add } = useCart();
  const single = product.sizes.length === 1;
  const [size, setSize] = useState<string | null>(single ? product.sizes[0] : null);
  const [error, setError] = useState(false);
  const chipsRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const onAdd = () => {
    if (!size) {
      setError(true);
      const el = chipsRef.current;
      if (el) {
        el.classList.remove('shake');
        void el.offsetWidth;
        el.classList.add('shake');
      }
      return;
    }
    setError(false);
    add(product, size, artRef.current?.querySelector('svg, img') ?? artRef.current);
  };

  return (
    <div className="flex flex-col gap-3">
      {!single && (
        <div>
          <div ref={chipsRef} role="radiogroup" aria-labelledby={`${id}-l`} aria-describedby={error ? `${id}-e` : undefined} className="flex flex-wrap gap-1.5">
            <span id={`${id}-l`} className="sr-only">Talla de {product.name}</span>
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                className="size-chip"
                onClick={() => {
                  setSize(s);
                  setError(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <p id={`${id}-e`} className={`label mt-1.5 h-4 text-[#9E1C1C] transition-opacity duration-200 ${error ? 'opacity-100' : 'opacity-0'}`} aria-live="polite">
            {error ? 'Elige una talla primero' : ''}
          </p>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="tnum text-[1.25rem] font-[750] [font-stretch:100%]">{formatCOP(product.price)}</span>
        <button type="button" className="btn btn-ink" onClick={onAdd} aria-label={`Agregar ${product.name} al carrito`}>
          <IconPlus />
          Agregar
        </button>
      </div>
    </div>
  );
}

function AskDM({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="label text-[#121212]/60">Sin fotos aún</span>
      <a href={IG_DM} target="_blank" rel="noopener" className="btn btn-ink w-full whitespace-nowrap" aria-label={`Preguntar por ${product.name} en Instagram`}>
        Preguntar por DM
      </a>
    </div>
  );
}

/** Ficha vertical: foto (o dibujo técnico) arriba, datos abajo. */
export function ProductCard({ product, soon = false, className = '', artClassName = '' }: { product: Product; soon?: boolean; className?: string; artClassName?: string }) {
  const artRef = useRef<HTMLDivElement>(null);
  const photo = Boolean(product.image);
  return (
    <article className={`graph-paper relative flex flex-col overflow-hidden rounded-[18px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] ${className}`}>
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
        <span className="label tnum">{soon ? product.note : product.code}</span>
        {!soon && <span className="label truncate text-[#121212]/55">{product.brand ?? product.note}</span>}
      </div>
      <div ref={artRef} className={`card-art relative mx-4 mt-2 shrink-0 ${photo ? 'overflow-hidden rounded-[10px] bg-[#dcddd8]' : 'aspect-[5/6]'} ${artClassName}`}>
        {/* Proporción 4:5 con relleno: Safari de iPhone no siempre respeta aspect-ratio en flex */}
        {photo && <div aria-hidden style={{ paddingTop: '125%' }} />}
        {!photo && (
          <>
            {/* cotas de la ficha técnica */}
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[#121212]/30" />
            <span aria-hidden className="absolute bottom-[-3px] left-0 h-[7px] w-px bg-[#121212]/40" />
            <span aria-hidden className="absolute right-0 bottom-[-3px] h-[7px] w-px bg-[#121212]/40" />
          </>
        )}
        <Flat product={product} className={`card-flat ${photo ? 'absolute inset-0' : ''} h-full w-full object-cover`} />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-4">
        <div>
          <h3 className="text-[1.3rem] leading-tight font-[800] [font-stretch:110%] text-balance">{product.name}</h3>
          {!soon && photo && <p className="mt-1 text-[0.9rem] text-[#121212]/65">{product.note}</p>}
        </div>
        <div className="mt-auto">{soon ? <AskDM product={product} /> : <AddControls product={product} artRef={artRef} />}</div>
      </div>
    </article>
  );
}

/** Ficha horizontal para las secciones apiladas. */
export function ProductRow({ product, className = '' }: { product: Product; className?: string }) {
  const artRef = useRef<HTMLDivElement>(null);
  return (
    <article className={`graph-paper grid overflow-hidden rounded-[22px] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] md:grid-cols-[1.1fr_1fr] ${className}`}>
      <div ref={artRef} className="relative grid place-items-center border-b-2 border-[#121212]/80 p-6 md:border-r-2 md:border-b-0">
        <span className="label tnum absolute top-4 left-5 z-10">{product.code}</span>
        <Flat product={product} className="h-[min(46vh,400px)] w-auto max-w-full rounded-[12px] object-contain" />
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-8">
        <span className="label text-[#121212]/60">{product.brand ? `${product.brand} · ${product.note}` : product.note}</span>
        <h3 className="display text-[clamp(1.9rem,3.6vw,3rem)]">{product.name}</h3>
        <div className="mt-auto">
          <AddControls product={product} artRef={artRef} />
        </div>
      </div>
    </article>
  );
}
