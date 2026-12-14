# Historial de decisiones

## Origen
- Basada en el diseño "cinematic scroll animations" (Codrops): cilindro OGL + GSAP ScrollTrigger/ScrollSmoother.
- Skills usadas: impeccable, ui-ux-pro-max, las de Emil Kowalski, performance/core-web-vitals/best-practices (Addy Osmani),
  security-headers (squirrelscan), open-graph y twitter-cards (kostja94), find-skills, playwright-cli, agent-browser,
  memory-management (Anthropic). devkodeio/frontend-system-design es solo un PDF (no instalable).
- Generar fotos con IA (Gemini) falló (cuota 0); se usaron dibujos SVG y luego las fotos del dueño.

## Diseño
- Cada categoría tiñe la página (telón fijo con `--bg/--fg` interpolados por GSAP). Ninguna tienda de referencia tiene esto: es la identidad.
- Cada sección tiene un layout distinto: Jeans riel horizontal fijado; Gorras giro 3D + inclinación; Bolsos apilado;
  Tracksuits lámina fija que cambia; Chaquetas parallax con revelado; Buzos marquesina por velocidad; Accesorios magnéticos.
- Carrito en `<dialog>` lateral, localStorage `abusso-carrito-v1`, "vuelo al carrito" con WAAPI.
- Vista previa al compartir: `public/og.jpg` (1200×630, cilindro + ABUSSO + franja de colores). Regenerar con `node scripts/og/render.cjs`.
  Se descartó la versión con `mix-blend-mode: difference` porque invertía los colores de la ropa.

## Bugs resueltos
| Fecha | Síntoma | Causa | Arreglo |
|-------|---------|-------|---------|
| dic 2026 | Clic en tallas no funcionaba | foco desplazaba el wrapper fijo de ScrollSmoother | handlers en App.tsx (scroll/mousedown/focusin) |
| dic 2026 | En blanco de Tracksuits hacia abajo | triggers `once` desactualizados + ScrollSmoother en iPhone | `reveal()` con IntersectionObserver; ScrollSmoother solo escritorio |
| dic 2026 | iPhone: no deja bajar en Tracksuits | `ScrollTrigger.refresh()` al cargar cada foto | sin refresh en táctil |
| dic 2026 | iPhone: fotos gigantes | aspect-ratio en hijo flex | padding-top 125% + img absoluta |
| dic 2026 | WhatsApp sin vista previa | caché del teléfono | usar `?v=2` en el enlace; la página está bien |

## Rendimiento (Lighthouse 12.8 móvil, CPU 4x, 4G lenta)
| Momento | Score | TBT | LCP |
|---------|-------|-----|-----|
| Inicial | 61 | 2.270 ms | 3,0 s |
| Fuente sin incrustar + fotos pequeñas en móvil + render en transición | ~80 | ~530–700 ms | 2,5 s |
| Preparación diferida (`defer.ts`) | 79 (mediana 5) | 812 ms (vs 1.044 base) | 2,41 s |
- Montar secciones de a una se probó y se descartó (sin mejora clara, rompía enlaces del menú).
- El resto del TBT es arranque de React/GSAP y WebGL.

## Prueba de carga (copia local, autocannon)
100/250/500 conexiones sin pausa, 30 s: 0 errores en 91.166 peticiones. GitHub Pages: límite flexible 100 GB/mes.

## Seguridad
- GitHub Pages no permite cabeceras propias: X-Frame-Options y caché larga quedan para Cloudflare (`public/_headers`).
- `<meta name="referrer">` ya puesto. H1 estático en `index.html` para buscadores.

## Anuncio de prueba (dic 2026)
Aprobado por el dueño: foto feed 4:5 ("ABUSA / DEL ESTILO" + 3 fotos en abanico con etiqueta de color por sección) y Reel 9:16 de 12 s
(intro, 5 cortes con franja de color, cierre "Pide por DM"). Hecho con HTML + GSAP, cuadro a cuadro con Playwright y ffmpeg.
Sin precios ni envíos (no confirmados). Skills usadas: ad-creative y social (coreyhaines31/marketingskills).
