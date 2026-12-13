import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { categories, formatCOP, IG_DM, type Product } from '@/data/products';
import { Flat } from './Flat';
import { prefersReducedMotion } from '@/lib/gsap';

export interface CartLine {
  key: string;
  productId: string;
  size: string;
  qty: number;
}

const allProducts = new Map<string, Product>(categories.flatMap((c) => c.products.map((p) => [p.id, p] as const)));
export const getProduct = (id: string) => allProducts.get(id);

interface CartApi {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  bump: number;
  setOpen: (v: boolean) => void;
  add: (p: Product, size: string, from?: Element | null) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  registerTarget: (el: HTMLElement | null) => void;
}

const CartCtx = createContext<CartApi | null>(null);
export const useCart = () => {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCart fuera de CartProvider');
  return ctx;
};

const STORAGE = 'abusso-carrito-v1';

/** La prenda vuela en arco hasta el botón del carrito: muestra a dónde fue. */
function flyToCart(from: Element, to: HTMLElement, onLand: () => void) {
  if (prefersReducedMotion()) return onLand();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (a.width === 0 || a.height === 0) return onLand();
  const size = Math.min(a.width, a.height, 220);
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  const clone = from.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  Object.assign(outer.style, {
    position: 'fixed',
    left: `${a.left + a.width / 2 - size / 2}px`,
    top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: '9999',
    pointerEvents: 'none',
  });
  Object.assign(inner.style, { width: '100%', height: '100%' });
  Object.assign(clone.style, { width: '100%', height: '100%', display: 'block' });
  inner.appendChild(clone);
  outer.appendChild(inner);
  document.body.appendChild(outer);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const duration = 720;
  // X avanza parejo, Y acelera como si cayera hacia el carrito: el arco sale solo.
  outer.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], {
    duration,
    easing: 'cubic-bezier(0.3, 0, 0.7, 1)',
    fill: 'forwards',
  });
  const anim = inner.animate(
    [
      { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translateY(${dy}px) scale(0.12) rotate(-18deg)`, opacity: 0.9 },
    ],
    { duration, easing: 'cubic-bezier(0.55, -0.35, 0.9, 0.6)', fill: 'forwards' }
  );
  anim.onfinish = () => {
    outer.remove();
    onLand();
  };
}

export function buildOrderText(lines: CartLine[], total: number) {
  const rows = lines
    .map((l) => {
      const p = getProduct(l.productId);
      if (!p) return '';
      const talla = l.size === 'Única' ? 'Talla única' : `Talla ${l.size}`;
      return `• ${p.name}${p.brand ? ` · ${p.brand}` : ''} (${p.code}) · ${talla} · x${l.qty} · ${formatCOP(p.price * l.qty)}`;
    })
    .filter(Boolean)
    .join('\n');
  return `Hola Abusso, quiero hacer este pedido:\n\n${rows}\n\nTotal: ${formatCOP(total)}\n\nNombre:\nCiudad:`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE) || '[]') as CartLine[];
      return raw.filter((l) => allProducts.has(l.productId));
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const targetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(lines));
    } catch {
      /* sin almacenamiento: el carrito vive solo en esta visita */
    }
  }, [lines]);

  const add = useCallback((p: Product, size: string, from?: Element | null) => {
    const commit = () => {
      setLines((prev) => {
        const key = `${p.id}__${size}`;
        const found = prev.find((l) => l.key === key);
        if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
        return [...prev, { key, productId: p.id, size, qty: 1 }];
      });
      setBump((b) => b + 1);
    };
    toast(`${p.name} agregado`, {
      description: size === 'Única' ? 'Talla única' : `Talla ${size}`,
      action: { label: 'Ver carrito', onClick: () => setOpen(true) },
    });
    if (from && targetRef.current) flyToCart(from, targetRef.current, commit);
    else commit();
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const api = useMemo<CartApi>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((n, l) => n + (getProduct(l.productId)?.price ?? 0) * l.qty, 0);
    return {
      lines,
      count,
      total,
      open,
      bump,
      setOpen,
      add,
      setQty,
      clear: () => setLines([]),
      registerTarget: (el) => {
        targetRef.current = el;
      },
    };
  }, [lines, open, bump, add, setQty]);

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

function IconClose() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CartDrawer() {
  const { lines, total, count, open, setOpen, setQty, clear } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      requestAnimationFrame(() => d.classList.add('is-open'));
    } else if (d.open) {
      d.classList.remove('is-open');
      const panel = d.querySelector('.cart-panel') as HTMLElement;
      const done = () => d.open && d.close();
      const t = window.setTimeout(done, 460);
      panel.addEventListener('transitionend', () => {
        window.clearTimeout(t);
        done();
      }, { once: true });
    }
  }, [open]);

  // El enlace abre el chat por sí solo; aquí solo copiamos el pedido en el mismo clic.
  const send = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderText(lines, total));
      toast.success('Pedido copiado', { description: 'Pégalo en el chat de Instagram que se acaba de abrir.' });
    } catch {
      toast.error('No pudimos copiar el pedido', { description: 'Escríbelo en el chat o toma un pantallazo del carrito.' });
    }
  };

  const copyOnly = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderText(lines, total));
      toast.success('Pedido copiado');
    } catch {
      toast.error('Tu navegador bloqueó el portapapeles', { description: 'Toma un pantallazo del carrito y envíalo por DM.' });
    }
  };

  return (
    <dialog
      ref={ref}
      className="cart"
      aria-label="Carrito"
      onCancel={(e) => {
        e.preventDefault();
        setOpen(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) setOpen(false);
      }}
    >
      <div className="cart-panel graph-paper flex h-full flex-col shadow-[-24px_0_60px_rgba(0,0,0,0.35)]">
        <header className="flex items-center justify-between border-b-2 border-[#121212] px-5 py-4">
          <h2 className="display text-[2rem]">Carrito</h2>
          <div className="flex items-center gap-3">
            <span className="label tnum">{count} {count === 1 ? 'pieza' : 'piezas'}</span>
            <button className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-black/10" onClick={() => setOpen(false)} aria-label="Cerrar carrito" autoFocus>
              <IconClose />
            </button>
          </div>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
            <p className="display text-[2.6rem]">Vacío.</p>
            <p className="max-w-[32ch] text-[1rem] leading-relaxed text-[#121212]/75">
              Elige una talla en cualquier prenda y pulsa «Agregar». Cuando termines, envías el pedido por Instagram desde aquí.
            </p>
            <button className="btn btn-ink" onClick={() => setOpen(false)}>Seguir viendo</button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[#121212]/15 overflow-y-auto px-5">
              {lines.map((l) => {
                const p = getProduct(l.productId)!;
                return (
                  <li key={l.key} className="flex gap-4 py-4">
                    <div className="h-[96px] w-[80px] shrink-0 rounded-md border border-[#121212]/20 bg-white/50 p-1">
                      <Flat product={p} className="h-full w-full rounded-[4px] object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="label text-[#121212]/60">{p.code}</span>
                      <span className="truncate text-[1.05rem] font-bold">{p.name}</span>
                      <span className="text-[0.9rem] text-[#121212]/70">{l.size === 'Única' ? 'Talla única' : `Talla ${l.size}`}</span>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border-[1.5px] border-[#121212]/40">
                          <button className="grid size-9 cursor-pointer place-items-center text-lg" onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Quitar una unidad de ${p.name}`}>−</button>
                          <span className="tnum w-6 text-center font-semibold" aria-live="polite">{l.qty}</span>
                          <button className="grid size-9 cursor-pointer place-items-center text-lg" onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Agregar una unidad de ${p.name}`}>+</button>
                        </div>
                        <span className="tnum font-semibold">{formatCOP(p.price * l.qty)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <footer className="border-t-2 border-[#121212] px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="label">Total</span>
                <span className="display tnum text-[2rem]">{formatCOP(total)}</span>
              </div>
              <p className="mb-4 text-[0.875rem] leading-snug text-[#121212]/70">
                Copiamos tu pedido y abrimos el chat de @abusso__. Pégalo allí para confirmar pago y entrega.
              </p>
              <a href={IG_DM} target="_blank" rel="noopener" className="btn btn-ink w-full !min-h-[52px] !text-base" onClick={send}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
                Enviar pedido por Instagram
              </a>
              <div className="mt-2 flex justify-between">
                <button className="label cursor-pointer py-2 underline underline-offset-4" onClick={copyOnly}>Copiar pedido</button>
                <button className="label cursor-pointer py-2 text-[#121212]/60 underline underline-offset-4" onClick={clear}>Vaciar carrito</button>
              </div>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
