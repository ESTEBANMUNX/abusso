# Design — Abusso

## World
Lookbook que se vuelve ficha técnica. Arriba, el cilindro WebGL del diseño original (OGL + GSAP) con fotos editoriales y cámara guiada por el scroll. Debajo, cada categoría tiñe toda la página con el color de su prenda y los productos aparecen como dibujos técnicos sobre papel milimetrado.

## Color (estrategia: drenched por sección)
| Rol | Hex |
|---|---|
| Tinta / hero / cómo pedir / footer | #0B0B0C sobre #EDEEE9 |
| Jeans — índigo | #1C2A5E / texto #E9EDF8 |
| Gorras — concreto | #B9BBB4 / texto #111213 |
| Bolsos — cargo | #3E4630 / texto #ECEFE3 |
| Tracksuits — rojo pista | #9E1C1C / texto #FBEDEA |
| Chaquetas — verde varsity | #0F3D2E / texto #E8F1EC |
| Buzos — lima | #C7E14B / texto #141608 |
| Accesorios — cromo | #D5D8DD / texto #0E0F11 |
| Ficha (papel) | #EDEEE9 con cuadrícula 22px al 7% |

El fondo es un telón fijo (`--bg`) que GSAP interpola al entrar a cada sección; el nav usa `--fg`.

## Tipografía
Archivo Variable (autoalojada con @fontsource), eje de ancho:
- `.display`: 900, `font-stretch: 125%`, mayúsculas, tracking -0.035em, interlineado 0.86.
- `.label`: 650, `font-stretch: 62%`, mayúsculas, tracking 0.08em, 13px.
- Cuerpo: 400–500 a 100%; precios con cifras tabulares.

## Componentes
- Ficha (`ProductCard`): código, nota, dibujo con cotas, nombre, chips de talla (radiogroup), precio, botón «Agregar» en píldora de tinta.
- Ficha horizontal (`ProductRow`) para la pila de bolsos.
- Carrito: `<dialog>` lateral en papel, curva `--ease-drawer` 420 ms.
- Toasts: Sonner, abajo al centro.

## Movimiento
- Una gramática: los títulos suben letra a letra desde una máscara (expo.out, 28 ms de escalonado).
- Cada categoría tiene un gesto propio: riel horizontal fijado (jeans), giro sobre eje + inclinación del dibujo (gorras), pila de fichas (bolsos), lámina fija que cambia de conjunto (tracksuits), columnas a distinta velocidad con revelado por clip-path (chaquetas), marquesina que responde a la velocidad del scroll (buzos), dibujo magnético (accesorios).
- Agregar al carrito: la prenda vuela en arco hasta el botón (WAAPI, 720 ms) y el botón da un golpe de escala.
- `prefers-reduced-motion`: sin ScrollSmoother, sin pins ni recorridos de cámara; quedan fundidos.
