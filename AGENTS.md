# AGENTS.md

## Project shape
- Static storefront (no package manager, build, lint, test, or CI config in repo).
- Entry pages: `index.html` (home/catalog/FAQ) and `producto.html` (product detail via `?id=...`).
- Shared assets: `css/styles.css`, `js/comun.js`, `js/fondo.js`; page-specific rendering is inline in each HTML file.
- Catalog/data source of truth: `js/productos.js`.

## Working conventions
- Edit store config in `js/productos.js` top constants (`WHATSAPP_NUMERO`, `NOMBRE_TIENDA`, `REFRAN`, `VIDEO_FONDO`, `INSTAGRAM_URL`), not duplicated HTML.
- Products live in `PRODUCTOS` (`js/productos.js`). Keep `id` stable/URL-safe (used by `producto.html?id=...` and WhatsApp message text).
- `oculto: true` removes a product from both pages (`VISIBLES = PRODUCTOS.filter(p => !p.oculto)`). `producto.html` falls back to the first visible product when `id` is missing/unknown.
- Stock UI comes from `obtenerEstadoStock()` / `etiquetaStock()` in `js/productos.js` + `js/comun.js`; adjust thresholds/text there. Remote stock via `STOCK_API_URL` is cached in `sessionStorage`; local stock renders instantly and remote values apply in background. Network errors or invalid payloads (non-plain objects, arrays, unrecognized values) fall back to local stock; a local `"loading"` state falls back to `"out"` instead of staying stuck.
- Product `precio` is a number; always render with `formatearPrecio()` (es-AR, `$30.000`).
- Content/branding is Spanish (`es-AR`) for MITSU; preserve existing tone/structure unless requested.

## Product/media quirks
- Product detail supports either image-only or 3D (`modelo3d` + `model-viewer.min.js`). `producto.html` sets `model-viewer.minimumRenderScale = 0.7`.
- Real photos are listed per product in `galeria` (`string[]`, paths under `assets/img/`); they render as 4:5 thumbnails under the viewer and open in a `<dialog>` lightbox. `imagen` stays as card/share/poster image; `galeria` is also included in product JSON-LD.
- Home hero background is vector `assets/img/portada.svg` (transparent sky; `.bienvenida` background-color shows through). Keep it SVG so it stays sharp on high-DPI screens and lightweight.
- Local-file fallback: when opened as `file://`, `producto.html` loads `<modelo3d>.js` and expects `window.MODELOS[p.modelo3d]` (example: `assets/modelos/airpods_pro.glb.js`). Over HTTP it assigns the `.glb` path directly.
- Asset paths are relative (`assets/img/...`, `assets/modelos/...`, `assets/fonts/...`); keep them consistent with CSS/JS references.

## Verification
- No automated checks. After edits, manually smoke-test by opening `index.html` and `producto.html?id=<id>` (and verify WhatsApp links, menu, FAQ accordion, and 3D/image rendering as applicable).
