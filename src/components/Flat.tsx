import { useId } from 'react';
import type { Product } from '@/data/products';

/**
 * Dibujos técnicos (flats) de cada prenda, al estilo de una ficha técnica.
 * Se reemplazan automáticamente por `product.image` cuando existe una foto real.
 */

const INK = '#121212';

type Art = NonNullable<Product['art']>;

function Stitch({ d, color, w = 1.6 }: { d: string; color: string; w?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray="5 4" strokeLinecap="round" />;
}

function Jeans({ variant, fill, accent }: Art) {
  const legs: Record<string, [number, number, number, number]> = {
    baggy: [90, 190, 210, 310],
    carpenter: [88, 190, 210, 312],
    wide: [72, 196, 204, 328],
    distressed: [98, 189, 211, 302],
  };
  const [l1, l2, r1, r2] = legs[variant] ?? legs.baggy;
  return (
    <g>
      <path d={`M110 86 L101 150 L${l1} 440 L${l2} 440 L200 198 L${r1} 440 L${r2} 440 L299 150 L290 86 Z`} fill={fill} />
      <rect x="110" y="60" width="180" height="26" fill={fill} />
      {/* sombra lateral */}
      <path d={`M200 198 L${l2} 440 L${l2 - 28} 440 L196 210 Z`} fill={INK} opacity="0.12" />
      <path d={`M299 150 L${r2} 440 L${r2 - 16} 440 L290 160 Z`} fill={INK} opacity="0.1" />
      <g fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d={`M110 86 L101 150 L${l1} 440 L${l2} 440 L200 198 L${r1} 440 L${r2} 440 L299 150 L290 86`} />
        <rect x="110" y="60" width="180" height="26" />
        <path d="M200 86 L200 176" />
        <path d="M132 86 Q136 118 103 126" />
        <path d="M268 86 Q264 118 297 126" />
        {[122, 164, 236, 278].map((x) => (
          <rect key={x} x={x - 4} y="54" width="8" height="38" rx="2" fill={fill} />
        ))}
        <circle cx="200" cy="73" r="5.5" fill={accent} />
      </g>
      <Stitch d="M214 86 L214 152 Q214 172 200 178" color={accent} />
      <Stitch d="M136 86 Q140 124 104 134" color={accent} />
      <Stitch d="M264 86 Q260 124 296 134" color={accent} />
      <Stitch d={`M${l1 + 1} 426 L${l2 - 1} 426`} color={accent} />
      <Stitch d={`M${r1 + 1} 426 L${r2 - 1} 426`} color={accent} />
      <Stitch d="M112 66 L288 66" color={accent} w={1.2} />
      {variant === 'carpenter' && (
        <g stroke={INK} strokeWidth="3" fill={fill} strokeLinejoin="round">
          <rect x="250" y="250" width="42" height="64" rx="3" />
          <path d="M118 210 L150 210 L148 238 L120 238 Z" />
          <Stitch d="M254 258 L288 258" color={accent} />
        </g>
      )}
      {variant === 'distressed' && (
        <g fill="none" stroke="#F4F5F0" strokeWidth="3" strokeLinecap="round">
          {[290, 300, 310].map((y, i) => (
            <path key={y} d={`M${120 + i * 4} ${y} q 12 -5 24 0 q 12 5 22 0`} />
          ))}
          {[268, 280].map((y, i) => (
            <path key={y} d={`M${232 + i * 6} ${y} q 10 -4 20 0 q 10 4 18 0`} />
          ))}
          <path d="M146 380 q 8 -3 16 0" />
        </g>
      )}
      {/* bigotes */}
      <g stroke={INK} strokeWidth="1.5" opacity="0.25" fill="none">
        <path d="M150 170 q 20 8 40 4" />
        <path d="M154 182 q 18 6 34 3" />
        <path d="M250 170 q -20 8 -40 4" />
      </g>
    </g>
  );
}

function Cap({ variant, fill, accent }: Art, id: string) {
  const domeTop = variant === 'dad' ? 186 : 160;
  const dome = `M88 300 C 88 ${domeTop}, 312 ${domeTop}, 312 300 Z`;
  const flat = variant === 'snapback' || variant === 'fivepanel';
  const brim = flat
    ? 'M58 300 L342 300 L330 338 L70 338 Z'
    : 'M76 296 C 112 384, 288 384, 324 296 C 284 334, 116 334, 76 296 Z';
  return (
    <g>
      <defs>
        <pattern id={`${id}-mesh`} width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill={fill} />
          <circle cx="4.5" cy="4.5" r="2.4" fill="#EDEEE9" opacity="0.55" />
        </pattern>
      </defs>
      <path d={dome} fill={fill} />
      {variant === 'trucker' && (
        <>
          <path d={`M88 300 C 88 ${domeTop + 46}, 130 ${domeTop + 22}, 170 ${domeTop + 18} Q 146 214 138 300 Z`} fill={`url(#${id}-mesh)`} />
          <path d={`M312 300 C 312 ${domeTop + 46}, 270 ${domeTop + 22}, 230 ${domeTop + 18} Q 254 214 262 300 Z`} fill={`url(#${id}-mesh)`} />
        </>
      )}
      <path d={dome} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round">
        {variant !== 'fivepanel' && <path d={`M200 ${domeTop + 34} L200 300`} />}
        <path d={`M200 ${domeTop + 34} Q 150 210 140 300`} />
        <path d={`M200 ${domeTop + 34} Q 250 210 260 300`} />
      </g>
      <circle cx="200" cy={domeTop + 32} r="8" fill={fill} stroke={INK} strokeWidth="2.5" />
      <path d="M88 300 L312 300" stroke={INK} strokeWidth="3" />
      <path d={brim} fill={fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d={brim} fill={INK} opacity="0.14" />
      {flat ? (
        <Stitch d="M76 312 L324 312 M80 324 L320 324" color={accent} />
      ) : (
        <Stitch d="M92 306 C 124 360, 276 360, 308 306" color={accent} />
      )}
      {/* parche / bordado */}
      {variant === 'trucker' && <rect x="160" y="228" width="80" height="44" rx="6" fill={accent} stroke={INK} strokeWidth="2.5" />}
      {variant === 'fivepanel' && <rect x="176" y="236" width="48" height="28" rx="3" fill={accent} stroke={INK} strokeWidth="2.5" />}
      {(variant === 'snapback' || variant === 'dad' || variant === 'trucker') && (
        <path
          d="M186 266 L198 236 h6 l12 30 h-8 l-3 -8 h-10 l-3 8 Z M199 252 h6 l-3 -8 Z"
          fill={variant === 'trucker' ? INK : accent}
          fillRule="evenodd"
          transform={variant === 'snapback' ? 'translate(-2 -6) scale(1.02)' : undefined}
        />
      )}
      <g fill={INK} opacity="0.55">
        <circle cx="152" cy={domeTop + 76} r="3" />
        <circle cx="248" cy={domeTop + 76} r="3" />
      </g>
    </g>
  );
}

function Bag({ variant, fill, accent }: Art) {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (variant === 'banano') {
    return (
      <g>
        <path d="M24 278 L72 284 M328 284 L376 278" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <path d="M24 278 L72 284 M328 284 L376 278" stroke={fill} strokeWidth="10" strokeLinecap="round" />
        <path d="M70 250 Q200 196 330 250 L330 336 Q200 388 70 336 Z" fill={fill} {...s} />
        <path d="M92 300 Q200 262 308 300 L308 330 Q200 368 92 330 Z" fill="#EDEEE9" {...s} strokeWidth={2.5} />
        <path d="M92 300 Q200 262 308 300" fill="none" stroke={accent} strokeWidth="3" />
        <path d="M80 262 Q200 214 320 262" fill="none" {...s} strokeWidth={2.5} />
        <rect x="290" y="252" width="12" height="26" rx="3" fill={accent} {...s} strokeWidth={2} />
        <Stitch d="M78 246 Q200 198 322 246" color={accent} />
      </g>
    );
  }
  if (variant === 'tote') {
    return (
      <g>
        <path d="M132 186 C 132 70, 196 70, 196 186 M204 186 C 204 70, 268 70, 268 186" fill="none" stroke={INK} strokeWidth="14" />
        <path d="M132 186 C 132 70, 196 70, 196 186 M204 186 C 204 70, 268 70, 268 186" fill="none" stroke={accent} strokeWidth="8" />
        <path d="M96 180 L304 180 L318 430 L82 430 Z" fill={fill} {...s} />
        <path d="M96 180 L304 180 L305 204 L95 204 Z" fill={INK} opacity="0.12" />
        <rect x="160" y="270" width="80" height="80" fill={accent} {...s} strokeWidth={2.5} />
        <Stitch d="M98 196 L302 196 M88 414 L312 414" color={accent} />
      </g>
    );
  }
  if (variant === 'mochila') {
    return (
      <g>
        <path d="M110 170 Q80 200 92 380 M290 170 Q320 200 308 380" fill="none" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <path d="M110 170 Q80 200 92 380 M290 170 Q320 200 308 380" fill="none" stroke={fill} strokeWidth="10" strokeLinecap="round" />
        <path d="M176 112 C 176 70, 224 70, 224 112" fill="none" stroke={INK} strokeWidth="9" />
        <rect x="108" y="108" width="184" height="316" rx="46" fill={fill} {...s} />
        <path d="M120 170 Q200 120 280 170" fill="none" {...s} strokeWidth={2.5} />
        <rect x="134" y="262" width="132" height="122" rx="18" fill={INK} fillOpacity="0.16" {...s} strokeWidth={2.5} />
        <path d="M140 300 L260 300" {...s} strokeWidth={2.5} />
        <rect x="186" y="290" width="28" height="12" rx="3" fill={accent} {...s} strokeWidth={2} />
        <Stitch d="M140 382 L260 382 M118 160 Q200 112 282 160" color={accent} />
      </g>
    );
  }
  // crossbody
  return (
    <g>
      <path d="M118 214 C 110 40, 290 40, 282 214" fill="none" stroke={INK} strokeWidth="16" />
      <path d="M118 214 C 110 40, 290 40, 282 214" fill="none" stroke={accent} strokeWidth="10" />
      <rect x="88" y="196" width="224" height="180" rx="28" fill={fill} {...s} />
      <path d="M100 232 L300 232" {...s} strokeWidth={2.5} fill="none" />
      <rect x="270" y="224" width="14" height="24" rx="3" fill={accent} {...s} strokeWidth={2} />
      <rect x="118" y="262" width="164" height="88" rx="12" fill={INK} fillOpacity="0.18" {...s} strokeWidth={2.5} />
      <rect x="182" y="278" width="36" height="10" rx="2" fill={accent} />
      <Stitch d="M124 342 L276 342 M96 220 L304 220" color={accent} />
    </g>
  );
}

function Top({ x = 0, scale = 1, fill, accent, hood, zip, pocket, collar, cuffs = true, sleeveFill, children }: {
  x?: number; scale?: number; fill: string; accent: string; hood?: boolean; zip?: boolean; pocket?: boolean;
  collar?: 'crew' | 'stand' | 'point' | 'rib'; cuffs?: boolean; sleeveFill?: string; children?: React.ReactNode;
}) {
  const s = { stroke: INK, strokeWidth: 3 / scale, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const sf = sleeveFill ?? fill;
  return (
    <g transform={`translate(${x} 0) scale(${scale})`} style={{ transformOrigin: '0 0' }}>
      {hood && <path d="M138 128 C 124 30, 276 30, 262 128 Z" fill={fill} {...s} />}
      {hood && <path d="M156 124 C 150 66, 250 66, 244 124 Z" fill={INK} opacity="0.22" />}
      <path d="M104 132 L58 168 L36 390 L84 398 L102 214" fill={sf} {...s} />
      <path d="M296 132 L342 168 L364 390 L316 398 L298 214" fill={sf} {...s} />
      <path d="M104 132 L156 110 Q200 130 244 110 L296 132 L304 410 L96 410 Z" fill={fill} {...s} />
      <path d="M296 132 L304 410 L272 410 L282 150 Z" fill={INK} opacity="0.1" />
      {cuffs && (
        <g {...s} fill={sf}>
          <path d="M36 390 L84 398 L82 420 L34 412 Z" />
          <path d="M364 390 L316 398 L318 420 L366 412 Z" />
          <path d="M96 410 L304 410 L304 436 L96 436 Z" fill={fill} />
        </g>
      )}
      {cuffs && <Stitch d="M100 418 L300 418 M100 426 L300 426" color={accent} w={1.2} />}
      {collar === 'crew' && <path d="M156 110 Q200 150 244 110" fill="none" {...s} strokeWidth={10 / scale} stroke={accent} />}
      {collar === 'crew' && <path d="M156 110 Q200 150 244 110" fill="none" {...s} />}
      {collar === 'stand' && <path d="M160 110 L160 88 L240 88 L240 110 Q200 128 160 110 Z" fill={fill} {...s} />}
      {collar === 'rib' && <path d="M150 112 L170 96 Q200 112 230 96 L250 112 Q200 140 150 112 Z" fill={accent} {...s} />}
      {collar === 'point' && (
        <g {...s} fill={fill}>
          <path d="M156 110 L176 160 L200 128 Z" />
          <path d="M244 110 L224 160 L200 128 Z" />
        </g>
      )}
      {hood && (
        <g stroke={accent} strokeWidth={4 / scale} strokeLinecap="round">
          <path d="M184 128 L180 206" />
          <path d="M216 128 L220 206" />
        </g>
      )}
      {zip && (
        <g>
          <path d={`M200 ${hood || collar === 'stand' ? 92 : 128} L200 410`} stroke={INK} strokeWidth={5 / scale} />
          <path d={`M200 ${hood || collar === 'stand' ? 92 : 128} L200 410`} stroke={accent} strokeWidth={2 / scale} strokeDasharray="2 3" />
          <rect x="194" y={hood ? 140 : 132} width="12" height="22" rx="3" fill={accent} {...s} strokeWidth={2 / scale} />
        </g>
      )}
      {pocket && <path d="M140 300 L260 300 L282 376 L118 376 Z" fill={fill} {...s} />}
      {pocket && <Stitch d="M146 308 L254 308" color={accent} />}
      {children}
    </g>
  );
}

function Hoodie({ variant, fill, accent }: Art) {
  if (variant === 'crew') return <Top fill={fill} accent={accent} collar="crew"><path d="M182 210 h36 v8 h-36z" fill={accent} /></Top>;
  if (variant === 'zip') return (
    <Top fill={fill} accent={accent} hood zip>
      <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M130 300 L150 360" />
        <path d="M270 300 L250 360" />
      </g>
    </Top>
  );
  return <Top fill={fill} accent={accent} hood pocket />;
}

function Jacket({ variant, fill, accent }: Art) {
  if (variant === 'varsity') {
    return (
      <Top fill={fill} accent={accent} collar="rib" sleeveFill={accent}>
        {[170, 210, 250, 290, 330, 370].map((y) => (
          <circle key={y} cx="200" cy={y} r="5" fill={accent} stroke={INK} strokeWidth="2" />
        ))}
        <path d="M200 132 L200 410" stroke={INK} strokeWidth="2.5" />
        <path d="M128 230 L146 186 h10 l18 44 h-11 l-4 -11 h-16 l-4 11 Z M150 210 h10 l-5 -14 Z" fill={accent} stroke={INK} strokeWidth="2" fillRule="evenodd" />
        <Stitch d="M98 404 L302 404" color={accent} />
      </Top>
    );
  }
  if (variant === 'puffer') {
    return (
      <Top fill={fill} accent={accent} collar="stand" zip cuffs={false}>
        <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
          {[170, 220, 270, 320, 370].map((y) => (
            <path key={y} d={`M100 ${y} Q150 ${y + 10} 200 ${y} Q250 ${y + 10} 300 ${y}`} />
          ))}
          {[200, 260, 320].map((y) => (
            <g key={y}>
              <path d={`M${68 - (y - 200) / 10} ${y} L98 ${y + 6}`} />
              <path d={`M${332 + (y - 200) / 10} ${y} L302 ${y + 6}`} />
            </g>
          ))}
        </g>
        <path d="M96 410 L304 410" stroke={INK} strokeWidth="3" />
      </Top>
    );
  }
  return (
    <Top fill={fill} accent={accent} collar="point">
      <path d="M200 128 L200 410" stroke={INK} strokeWidth="2.5" />
      {[176, 236, 296, 356].map((y) => (
        <circle key={y} cx="210" cy={y} r="5" fill={accent} stroke={INK} strokeWidth="2" />
      ))}
      <g fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M126 190 L178 190 L178 214 L152 226 L126 214 Z" />
        <path d="M222 190 L274 190 L274 214 L248 226 L222 214 Z" />
      </g>
      <Stitch d="M120 180 L184 180 M216 180 L280 180 M140 236 L140 380 M260 236 L260 380" color={accent} />
    </Top>
  );
}

function Tracksuit({ fill, accent, variant }: Art) {
  const stripe = variant === 'velour' ? 0 : 1;
  return (
    <g>
      <Top x={-6} scale={0.62} fill={fill} accent={accent} collar="stand" zip>
        {stripe ? (
          <g stroke={accent} strokeWidth="9" strokeLinecap="round">
            <path d="M74 190 L52 384" />
            <path d="M326 190 L348 384" />
          </g>
        ) : null}
      </Top>
      <g transform="translate(206 88)">
        <rect x="18" y="0" width="140" height="22" fill={fill} stroke={INK} strokeWidth="3" />
        <path d="M18 22 L8 340 L74 340 L88 108 L102 340 L168 340 L158 22 Z" fill={fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M88 108 L102 340 L84 340 Z" fill={INK} opacity="0.12" />
        {stripe ? (
          <g stroke={accent} strokeWidth="7" strokeLinecap="round">
            <path d="M22 26 L13 334" />
            <path d="M154 26 L163 334" />
          </g>
        ) : null}
        <g stroke={INK} strokeWidth="3" fill={fill}>
          <rect x="8" y="340" width="66" height="22" />
          <rect x="102" y="340" width="66" height="22" />
        </g>
        <path d="M78 4 L74 40 M98 4 L102 40" stroke={accent} strokeWidth="3" strokeLinecap="round" />
        <Stitch d="M24 11 L152 11" color={accent} w={1.2} />
      </g>
    </g>
  );
}

function Accessory({ variant, fill, accent }: Art) {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (variant === 'chain') {
    const links = Array.from({ length: 19 }, (_, i) => {
      const t = Math.PI * (0.02 + (i / 18) * 0.96);
      const cx = 200 - Math.cos(t) * 128;
      const cy = 120 + Math.sin(t) * 250;
      const ang = (Math.atan2(Math.cos(t) * 250, Math.sin(t) * 128) * 180) / Math.PI;
      return { cx, cy, ang, i };
    });
    return (
      <g>
        {links.map(({ cx, cy, ang, i }) => (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${-ang + 90})`}>
            <ellipse rx="19" ry={i % 2 ? 9 : 12} fill={fill} {...s} />
            <ellipse rx="9" ry={i % 2 ? 3 : 5} fill="#EDEEE9" stroke={accent} strokeWidth="2" />
          </g>
        ))}
        <rect x="68" y="100" width="20" height="34" rx="6" fill={fill} {...s} />
      </g>
    );
  }
  if (variant === 'socks') {
    const sock = 'M150 70 L214 70 L214 290 Q214 322 246 338 L304 364 Q340 380 324 416 Q308 446 268 430 L172 386 Q150 374 150 340 Z';
    return (
      <g>
        <path d={sock} transform="translate(-48 20)" fill={fill} {...s} />
        <path d={sock} transform="translate(-48 20)" fill={INK} opacity="0.1" />
        <path d={sock} fill={fill} {...s} />
        <g fill={accent}>
          <rect x="151.5" y="102" width="61" height="14" />
          <rect x="151.5" y="126" width="61" height="8" />
        </g>
        <path d="M150 70 L214 70 L214 92 L150 92 Z" fill={fill} {...s} />
        <Stitch d="M156 80 L208 80" color={INK} w={1.2} />
        <path d="M268 430 Q290 400 324 410" fill="none" {...s} strokeWidth={2.5} />
      </g>
    );
  }
  if (variant === 'glasses') {
    return (
      <g>
        <path d="M58 200 L18 186 M342 200 L382 186" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M54 196 Q200 150 346 196 Q352 262 304 284 Q250 298 214 256 L186 256 Q150 298 96 284 Q48 262 54 196 Z" fill={fill} {...s} />
        <path d="M84 214 Q150 190 190 200 L180 240 Q130 210 84 230 Z" fill={accent} opacity="0.75" />
        <path d="M222 200 Q270 186 318 206 L314 224 Q260 204 220 236 Z" fill={accent} opacity="0.55" />
        <path d="M54 196 Q200 150 346 196" fill="none" stroke={accent} strokeWidth="3" />
      </g>
    );
  }
  if (variant === 'belt') {
    return (
      <g transform="rotate(-10 200 240)">
        <rect x="70" y="214" width="300" height="48" rx="6" fill={fill} {...s} />
        <Stitch d="M110 224 L364 224 M110 252 L364 252" color={accent} />
        <path d="M370 214 L388 238 L370 262" fill={fill} {...s} />
        <rect x="22" y="196" width="72" height="84" rx="10" fill="none" stroke={INK} strokeWidth="16" />
        <rect x="22" y="196" width="72" height="84" rx="10" fill="none" stroke={accent} strokeWidth="10" />
        <path d="M58 200 L58 276" stroke={INK} strokeWidth="6" />
        {[150, 190, 230, 270].map((x) => (
          <circle key={x} cx={x} cy="238" r="4" fill="#EDEEE9" stroke={INK} strokeWidth="2" />
        ))}
      </g>
    );
  }
  // llavero
  return (
    <g>
      <path d="M150 70 Q150 40 180 40 L220 40 Q250 40 254 74 L268 220 Q272 262 230 262 L196 262 Q156 262 160 220 Z" fill="none" stroke={INK} strokeWidth="18" strokeLinejoin="round" />
      <path d="M150 70 Q150 40 180 40 L220 40 Q250 40 254 74 L268 220 Q272 262 230 262 L196 262 Q156 262 160 220 Z" fill="none" stroke={fill} strokeWidth="11" strokeLinejoin="round" />
      <path d="M150 90 L160 210" stroke={accent} strokeWidth="5" strokeLinecap="round" />
      <circle cx="212" cy="304" r="34" fill="none" stroke={INK} strokeWidth="9" />
      <circle cx="212" cy="304" r="34" fill="none" stroke="#B8BEC6" strokeWidth="5" />
      <path d="M200 334 L196 360" stroke={INK} strokeWidth="5" />
      <rect x="150" y="356" width="96" height="80" rx="14" fill={fill} {...s} transform="rotate(-6 198 396)" />
      <path d="M186 412 L198 382 h6 l12 30 h-8 l-3 -8 h-10 l-3 8 Z M199 398 h6 l-3 -8 Z" fill={accent} fillRule="evenodd" transform="rotate(-6 198 396)" />
    </g>
  );
}

export function Flat({ product, className }: { product: Product; className?: string }) {
  const id = useId().replace(/:/g, '');
  const { art } = product;
  if (product.image || !art) {
    return <img src={product.image} alt={product.brand ? `${product.name}, ${product.brand}` : product.name} className={className} loading="lazy" decoding="async" />;
  }
  let body: React.ReactNode;
  switch (art.kind) {
    case 'jeans': body = <Jeans {...art} />; break;
    case 'cap': body = Cap(art, id); break;
    case 'bag': body = <Bag {...art} />; break;
    case 'tracksuit': body = <Tracksuit {...art} />; break;
    case 'jacket': body = <Jacket {...art} />; break;
    case 'hoodie': body = <Hoodie {...art} />; break;
    default: body = <Accessory {...art} />;
  }
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`Dibujo técnico: ${product.name}`}>
      {body}
    </svg>
  );
}
