// Catálogo de Abusso.
// Los precios son de referencia: cámbialos aquí por los reales.
// Las fotos viven en /public/productos/. Un producto sin `image` se muestra con su dibujo técnico.
// Una categoría con `soon: true` muestra dibujos sin precio y manda a preguntar por DM.

export type ArtKind = 'jeans' | 'cap' | 'bag' | 'tracksuit' | 'jacket' | 'hoodie' | 'accessory';

export interface Product {
  id: string;
  code: string;
  name: string;
  brand?: string;
  price: number;
  sizes: string[];
  note: string;
  art?: { kind: ArtKind; variant: string; fill: string; accent: string };
  image?: string;
}

export interface Category {
  id: string;
  title: string;
  line: string;
  bg: string;
  fg: string;
  nav?: string;
  layout: 'track' | 'flip' | 'stack' | 'split' | 'parallax' | 'swatch' | 'magnet';
  soon?: boolean;
  products: Product[];
}

const TALLAS = ['S', 'M', 'L', 'XL'];
const UNICA = ['Única'];
const CINTURA = ['28', '30', '32', '34', '36'];
const CNB = 'Cannabis';
const LM = 'Loyal Meet';
const img = (slug: string) => `./productos/${slug}.webp`;

// Fábrica corta para prendas con foto
let n = 0;
const item = (cat: string, slug: string, name: string, brand: string, price: number, sizes: string[], note: string): Product => ({
  id: slug,
  code: `ABS-${cat}-${String(++n).padStart(2, '0')}`,
  name,
  brand,
  price,
  sizes,
  note,
  image: img(slug),
});

export const categories: Category[] = [
  {
    id: 'jeans',
    title: 'Jeans',
    line: 'Baggy, barrel y cargo. Bota ancha, lavados fuertes y caída que se arruga donde tiene que arrugarse.',
    bg: '#1C2A5E',
    fg: '#E9EDF8',
    layout: 'track',
    products: [
      item('JN', 'cnb-baggy-azul', 'Baggy Azul', CNB, 189900, CINTURA, 'Lavado medio'),
      item('JN', 'cnb-baggy-barrel-guinza', 'Baggy Barrel Guinza', CNB, 199900, CINTURA, 'Corte barrel'),
      item('JN', 'cnb-baggy-gahe-azul-claro', 'Baggy Gahe Azul Claro', CNB, 189900, CINTURA, 'Azul claro'),
      item('JN', 'cnb-baggy-uranio', 'Baggy Uranio', CNB, 209900, CINTURA, 'Bicolor gris y negro'),
      item('JN', 'cnb-baggy-4-lineas', 'Baggy 4 Líneas', CNB, 209900, CINTURA, 'Franjas laterales'),
      item('JN', 'cnb-baggy-argon-cruzado', 'Baggy Argon Cruzado', CNB, 209900, CINTURA, 'Tiro cruzado'),
      item('JN', 'cnb-baggy-arrugado', 'Baggy Arrugado', CNB, 199900, CINTURA, 'Arrugas en la bota'),
      item('JN', 'cnb-baggy-arrugas-azul', 'Baggy Arrugas Azul', CNB, 199900, CINTURA, 'Arrugas en la bota'),
      item('JN', 'cnb-baggy-arrugas-oxidado', 'Baggy Arrugas Oxidado', CNB, 199900, CINTURA, 'Lavado oxidado'),
      item('JN', 'cnb-baggy-arrugas-negro-mate', 'Baggy Arrugas Negro Mate', CNB, 199900, CINTURA, 'Negro mate'),
      item('JN', 'cnb-baggy-azul-verde', 'Baggy Azul Lavado', CNB, 189900, CINTURA, 'Lavado claro'),
      item('JN', 'cnb-baggy-azul-claro', 'Baggy Azul Claro', CNB, 189900, CINTURA, 'Azul claro'),
      item('JN', 'cnb-baggy-azul-oscuro', 'Baggy Azul Oscuro', CNB, 189900, CINTURA, 'Azul oscuro'),
      item('JN', 'lm-jean-baggy-negro-dirty', 'Jean Baggy Negro Dirty', LM, 199900, CINTURA, 'Negro lavado'),
      item('JN', 'lm-cargo-denim', 'Pantalón Cargo Denim', LM, 209900, CINTURA, 'Bolsillos cargo'),
    ],
  },
  {
    id: 'gorras',
    title: 'Gorras',
    line: 'Todavía no están en la web. Escríbenos por DM y te mostramos lo que hay.',
    bg: '#B9BBB4',
    fg: '#111213',
    layout: 'flip',
    soon: true,
    products: [
      { id: 'gr-trucker', code: 'Trucker', name: 'Trucker', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'cap', variant: 'trucker', fill: '#151515', accent: '#EDEEE9' } },
      { id: 'gr-snap', code: 'Snapback', name: 'Snapback', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'cap', variant: 'snapback', fill: '#9E1C1C', accent: '#111' } },
      { id: 'gr-5p', code: 'Five panel', name: 'Five Panel', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'cap', variant: 'fivepanel', fill: '#3E4630', accent: '#C7E14B' } },
      { id: 'gr-dad', code: 'Dad cap', name: 'Dad Cap', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'cap', variant: 'dad', fill: '#D8CBB0', accent: '#5B4A2E' } },
    ],
  },
  {
    id: 'bolsos',
    title: 'Bolsos',
    line: 'Lo justo para salir: llaves, celular, billetera y lo que se acumule.',
    bg: '#3E4630',
    fg: '#ECEFE3',
    layout: 'stack',
    products: [item('BL', 'lm-tote-make-simple', 'Tote Bag Negra Make Simple', LM, 69900, UNICA, 'Lona estampada')],
  },
  {
    id: 'tracksuits',
    title: 'Tracksuits',
    line: 'Sudaderas y pantalones de felpa para armar el conjunto en el mismo tono.',
    bg: '#9E1C1C',
    fg: '#FBEDEA',
    layout: 'split',
    products: [
      item('TK', 'lm-hoodie-brick-rose', 'Hoodie Brick Rosé', LM, 189900, TALLAS, 'Combina con el pantalón Brick Rosé'),
      item('TK', 'lm-pantalon-sudadera-brick-rose', 'Pantalón Sudadera Brick Rosé', LM, 169900, TALLAS, 'Felpa lavada'),
      item('TK', 'lm-pantalon-creators-cafe', 'Pantalón Baggy Creators Café', LM, 169900, TALLAS, 'Combina con la chaqueta café'),
      item('TK', 'lm-pantalon-baggy-clasico-gris', 'Pantalón Baggy Clásico Gris', LM, 159900, TALLAS, 'Gris jaspe'),
    ],
  },
  {
    id: 'chaquetas',
    title: 'Chaquetas',
    line: 'Capas para la noche fría y para que se note quién llegó.',
    bg: '#0F3D2E',
    fg: '#E8F1EC',
    layout: 'parallax',
    products: [
      item('CH', 'cnb-puffer-blanca', 'Chaqueta Puffer Blanca', CNB, 329900, TALLAS, 'Puffer con capucha'),
      item('CH', 'lm-chaqueta-zipper-cafe', 'Chaqueta Zipper Café', LM, 219900, TALLAS, 'Capucha y cremallera'),
    ],
  },
  {
    id: 'buzos',
    title: 'Buzos',
    line: 'Felpa pesada, hombro caído y capucha que sí se queda en su sitio.',
    bg: '#C7E14B',
    fg: '#141608',
    layout: 'swatch',
    products: [
      item('BZ', 'cnb-hoodie-telarana', 'Hoodie Telaraña', CNB, 179900, TALLAS, 'Estampado en relieve'),
      item('BZ', 'cnb-hoodie-cnb420', 'Hoodie CNB420', CNB, 179900, TALLAS, 'Estampado frontal'),
      item('BZ', 'cnb-hoodie-cremallera', 'Hoodie Cremallera', CNB, 199900, TALLAS, 'Lavado arena'),
    ],
  },
  {
    id: 'camisetas',
    title: 'Camisetas y shorts',
    nav: 'Camisetas',
    line: 'Lo de todos los días: oversize, boxy, jorts y pantalonetas.',
    bg: '#E85A1B',
    fg: '#170903',
    layout: 'flip',
    products: [
      item('CM', 'cnb-camiseta-oversize', 'Camiseta Oversize', CNB, 89900, TALLAS, 'Oversize'),
      item('CM', 'cnb-camiseta-slim-chica', 'Camiseta Slim Fit para Chica', CNB, 79900, ['XS', 'S', 'M', 'L'], 'Corte slim, cuello polo'),
      item('CM', 'lm-camiseta-creators-marfil', 'Camiseta Oversize Creators Marfil', LM, 99900, TALLAS, 'Oversize'),
      item('CM', 'lm-camisilla-boxy-capas', 'Camisilla Boxy Capas Marfil', LM, 89900, TALLAS, 'Corte boxy'),
      item('CM', 'cnb-bermudas', 'Bermudas', CNB, 139900, CINTURA, 'Denim gris'),
      item('CM', 'lm-jort-gris', 'Jort Loyal Gris', LM, 149900, CINTURA, 'Denim lavado'),
      item('CM', 'lm-pantaloneta-neoclasic-vino', 'Pantaloneta Neoclasic Vino', LM, 109900, TALLAS, 'Felpa'),
    ],
  },
  {
    id: 'accesorios',
    title: 'Accesorios',
    line: 'Todavía no están en la web. Pregunta por DM qué cadenas, medias y demás hay disponibles.',
    bg: '#D5D8DD',
    fg: '#0E0F11',
    layout: 'magnet',
    soon: true,
    products: [
      { id: 'ac-cadena', code: 'Cadenas', name: 'Cadenas', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'accessory', variant: 'chain', fill: '#B8BEC6', accent: '#6B7380' } },
      { id: 'ac-medias', code: 'Medias', name: 'Medias', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'accessory', variant: 'socks', fill: '#EDEEE9', accent: '#9E1C1C' } },
      { id: 'ac-gafas', code: 'Gafas', name: 'Gafas', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'accessory', variant: 'glasses', fill: '#151515', accent: '#5C7BD9' } },
      { id: 'ac-correa', code: 'Correas', name: 'Correas', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'accessory', variant: 'belt', fill: '#1A1A1A', accent: '#B8BEC6' } },
      { id: 'ac-llavero', code: 'Llaveros', name: 'Llaveros', price: 0, sizes: UNICA, note: 'Ilustración', art: { kind: 'accessory', variant: 'keychain', fill: '#E85A1B', accent: '#1A1A1A' } },
    ],
  },
];

export const INSTAGRAM = 'abusso__';
export const IG_PROFILE = `https://www.instagram.com/${INSTAGRAM}/`;
export const IG_DM = `https://ig.me/m/${INSTAGRAM}`;

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export const formatCOP = (n: number) => cop.format(n);
