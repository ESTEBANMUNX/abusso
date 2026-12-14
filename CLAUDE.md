# Memoria del proyecto: Abusso

Tienda web de streetwear "Abusso" (Instagram @abusso__), de Tunja, Boyacá, Colombia. Precios en COP.
No hay pagos en la web: el cliente arma un carrito y el pedido se envía por DM de Instagram.
Habla siempre en español con el dueño. Detalle e historial: `memory/`.

## Publicación
| Qué | Dónde |
|-----|-------|
| Sitio en vivo | https://estebanmunx.github.io/abusso/ |
| Repo | github.com/ESTEBANMUNX/abusso (público: no subir datos personales) |
| Deploy | push a `main` → GitHub Actions (`.github/workflows/pages.yml`) → Pages |
| Pendiente | Mudanza a Cloudflare Pages (`public/_headers` ya listo). Al cambiar de dominio, actualizar `og:url`, `og:image`, `twitter:image` y `canonical` en `index.html` |

## Stack
Vite 7 + React 19 + TS + Tailwind v4. OGL (cilindro 3D del lookbook). GSAP 3.13: ScrollTrigger,
ScrollSmoother (solo escritorio), SplitText, CustomEase. Sonner (toasts). Fuente Archivo variable
(solo latín, `public/fonts/`, precargada). Datos en `src/data/products.ts`.

## Reglas que NO se pueden romper (aprendidas a golpes)
| Regla | Por qué |
|-------|---------|
| ScrollSmoother solo con puntero fino (escritorio) | En iPhone dejaba la página en blanco desde Tracksuits |
| En táctil no llamar `ScrollTrigger.refresh()` durante el scroll | Safari frena el scroll y lo devuelve atrás |
| Fotos de producto: relleno `padding-top:125%` + img `absolute`, no `aspect-ratio` en hijo flex | Safari iPhone mostraba las fotos gigantes |
| Entradas animadas con `reveal()` de `src/lib/gsap.ts` (IntersectionObserver) | Con `gsap.from(... once)` el contenido quedaba invisible |
| Efectos de secciones con `useDeferredEffect` (`src/lib/defer.ts`) | Evita una tarea larga al abrir (TBT) |
| Títulos con SplitText `type:'words,chars'` | Con solo `chars` cortaba palabras ("ACCES ORIOS") |
| Easing sin rebote (`expo.out`), nada elástico | Decisión de diseño |

## Preferencias del dueño
- No le gustan las capturas de pantalla en las respuestas: describir en texto (sí acepta ver archivos finales, p. ej. la imagen de vista previa).
- Quiere respuestas claras en español, sin jerga técnica innecesaria.
- Prueba la tienda en iPhone: todo cambio de scroll/animación debe pensarse para Safari.

## Estado del catálogo
| Categoría | Estado |
|-----------|--------|
| Jeans, Bolsos, Tracksuits, Chaquetas, Buzos, Camisetas y shorts | Con fotos (marcas Cannabis Natural Fashion y Loyal Meet) |
| Gorras, Accesorios | Sin fotos: dibujos SVG + "Preguntar por DM" |
| Precios | DE REFERENCIA (inventados). Pendiente lista real del dueño |
| Fotos de terceros | Pendiente confirmar permiso de uso con las marcas |

## Pendientes (por prioridad)
1. Precios reales. 2. Info de envíos/pagos/cambios (necesita datos del dueño). 3. Botón de WhatsApp (necesita número).
4. Ficha de producto: tallas agotadas, guía de tallas, botón fijo en móvil (idea de Nude Project/Kith).
5. Sección "Próximo drop" con cuenta regresiva (idea de Corteiz). 6. Datos legales Ley 1480.
→ Análisis completo de la competencia: `memory/competencia.md`

## Entorno cloud (sesiones de Claude Code)
- El contenedor se borra al cerrar: skills y CLIs instalados en `~/.claude` se pierden; esta memoria vive en el repo.
- Hosts permitidos en el entorno Default: skills.sh, estebanmunx.github.io, tiendas de referencia, cdn.shopify.com.
- `npx skills find` necesita `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Chromium local: `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (no hay Safari/WebKit).
- Mediciones: Lighthouse móvil, mediana de ≥3 corridas; en este contenedor el WebGL es por software y infla el TBT.
→ Historial de decisiones y mediciones: `memory/historial.md`
