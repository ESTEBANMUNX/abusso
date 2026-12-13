# Abusso — tienda web

**Ver la tienda: https://estebanmunx.github.io/abusso/**

Sitio de una página para Abusso (@abusso__): lookbook 3D animado + catálogo de jeans, gorras, bolsos, tracksuits, chaquetas, buzos y accesorios, con carrito que envía el pedido por DM de Instagram.

## Correr en tu computador
```bash
npm install
npm run dev
```
Abre http://localhost:5173

## Publicar
```bash
npm run build
```
Sube la carpeta `dist/` a Vercel, Netlify o cualquier hosting estático. (No funciona abriendo `dist/index.html` con doble clic: necesita un servidor.)

## Cambiar productos, precios y fotos
Todo está en `src/data/products.ts`.
- **Precios**: los actuales son de referencia, cámbialos por los reales.
- **Fotos**: están en `public/productos/` (WebP de máx. 1000 px). Para agregar un producto, copia una línea `item(...)` y pon el nombre del archivo.
- **Gorras y accesorios** (`soon: true`): se muestran con dibujos y un botón "Preguntar por DM", sin precio. Cuando tengas fotos, reemplázalos por productos con `item(...)` y quita `soon: true`.
- **Lookbook (cilindro 3D)**: `public/lookbook/img1.webp … img12.webp`, recortes cuadrados de 1024×1024 hechos con las fotos de producto.

## Cómo funciona el pedido
El carrito se guarda en el navegador. «Enviar pedido por Instagram» copia un texto con prendas, tallas y total, y abre `ig.me/m/abusso__` para pegarlo en el chat. No hay pagos en línea.

## Publicación en GitHub Pages
Cada push a `main` construye el sitio y lo publica con `.github/workflows/pages.yml`.
Una sola vez: en GitHub, **Settings → Pages → Build and deployment → Source: GitHub Actions**.

(`scripts-inline.py` solo sirve para la versión de claude.ai: incrusta JS y CSS en `dist/index.html`. GitHub Pages no lo necesita.)
