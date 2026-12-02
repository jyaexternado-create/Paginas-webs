# Ficha técnica · ECOM-002 KUBIK Tech

| Dato | Valor |
|---|---|
| Código | ECOM-002 |
| Tipo | Tienda virtual de tecnología (plantilla demostrativa) |
| Marca ficticia | KUBIK Tech · "Tecnología para llevar tus ideas más lejos" |
| Tecnología | HTML5, CSS3, JavaScript sin frameworks ni compilación |
| Peso total | ≈ 0,9 MB (sin fotos; los productos usan SVG generado) |
| Hosting | Estático (Netlify listo con `netlify.toml`) |
| Idioma / moneda | Español de Colombia · COP (pesos enteros, IVA incluido) |
| Navegador probado | Chromium (Playwright). Safari y Firefox no se probaron |
| Fecha | 2 de diciembre de 2026 |

## Identidad visual

- Colores: Grafito `#171923`, Violeta `#7657FF`, Turquesa `#38D6C5`, Gris hielo `#F3F5FA`, Blanco. Definidos como variables en `css/styles.css` (`:root`).
- Tipografías: Space Grotesk (títulos) e Inter (texto), desde Google Fonts.
- Logo: cubo isométrico + "KUBIK tech" (SVG en `js/utils.js → K.logoHTML` y `assets/icons/favicon.svg`).
- Imágenes: 22 dibujos SVG originales (teléfono, portátil, todo en uno, tablet, diadema, in-ear, parlante, barra, consola, control, micrófono, monitor, teclado, mouse, parlante inteligente, cámara, bombillo, cerradura, cargador, power bank, hub y reloj), con estilos y colores por producto. Ninguna fotografía externa.

## Arquitectura

Scripts clásicos en orden, todos bajo el espacio de nombres `window.KUBIK`:

| Archivo | Responsabilidad |
|---|---|
| `js/config.js` | Marca, envíos, cupones, rangos de precio, 8 categorías con definición de especificaciones, etiquetas y 33 territorios (32 departamentos + Bogotá D.C.) |
| `js/productos.js` | 36 productos ficticios con variantes |
| `js/contenido.js` | Textos de Nosotros, Contacto, Preguntas, Privacidad, Términos, Envíos, Cambios y Garantías |
| `js/utils.js` | Dinero, normalización de texto, escape HTML, almacenamiento seguro, eventos, íconos, CSV, validaciones |
| `js/ilustraciones.js` | Dibujos SVG; usa `<img>` si el producto tiene `imagen` |
| `js/tienda.js` | `K.datos` (catálogo con cambios del panel) y `K.tienda` (carrito, cupones, favoritos, comparador, pedidos demo) |
| `js/componentes.js` | Tarjeta, precio, disponibilidad, migas, selector de cantidad, acciones delegadas |
| `js/vistas.js` | Vistas de la tienda |
| `js/checkout.js` | Checkout de 3 pasos |
| `js/app.js` | Enrutador por `#`, marco (encabezado, menú, pie), contadores, barra de comparación |
| `js/admin.js` | Panel demo |

### Rutas

`#/` · `#/catalogo?q=&cat=&marca=&precio=&disp=&promo=&s.<spec>=&orden=` · `#/categoria/:id` · `#/producto/:id` · `#/comparar` · `#/favoritos` · `#/carrito` · `#/checkout` · `#/perfil` · `#/info/:pagina`. Los filtros quedan en la URL, así que una búsqueda filtrada se puede compartir.

### Almacenamiento (solo en el navegador)

| Clave localStorage | Contenido |
|---|---|
| `kubik-carrito` | Líneas `{id, sel, cant}` |
| `kubik-favoritos` | IDs |
| `kubik-comparar` | Hasta 4 IDs |
| `kubik-cupon` | Código aplicado |
| `kubik-pedidos-demo` | Compras demo (`DEMO-1001`…) y 5 de ejemplo (`EJ-0001`…) |
| `kubik-admin` | Cambios del panel (productos, categorías, ajustes) con versión |

sessionStorage `kubik-admin-demo` solo recuerda que se pasó la pantalla de entrada del panel. Todas las lecturas y escrituras están protegidas con `try/catch`: si el navegador bloquea el almacenamiento, la tienda sigue funcionando sin guardar.

## Reglas de negocio (demostrativas)

- Dinero en pesos enteros; los porcentajes se redondean hacia abajo.
- Envío estándar $15.000, gratis desde $300.000 (después de descuentos); express $29.000; recoger en tienda $0.
- Cupones: `KUBIK10` (10 %, máx. $150.000, compra mínima $500.000) y `BIENVENIDA` ($30.000, mínimo $200.000).
- Máximo 10 unidades por línea y nunca más de las existencias; producto agotado no se agrega.
- "Últimas unidades" con 3 o menos.
- Comparador: máximo 4 productos; muestra solo especificaciones definidas para la categoría y marca "mejor" solo donde la especificación es numérica y comparable.

## SEO y accesibilidad

- `title`, `description`, Open Graph (`assets/og-kubik.png` 1200×630), `twitter:card`, favicon SVG, `robots.txt`, `sitemap.xml`, `404.html`.
- La demo trae `noindex` a propósito. Limitación: con rutas `#`, los buscadores ven una sola página; para SEO por producto haría falta generar páginas estáticas o renderizado en servidor.
- Enlace "Saltar al contenido", foco visible, foco al título en cada cambio de vista, pestañas con flechas, diálogos con Escape, etiquetas en todos los campos, mensajes de error asociados (`aria-describedby`), `aria-live` en conteos y avisos, respeto a `prefers-reduced-motion`.

## Seguridad

- Sin claves, contraseñas ni tokens en el código. `integraciones.supabaseUrl/AnonKey` están vacíos.
- CSP estricta en `netlify.toml` (solo el propio sitio y Google Fonts).
- Todo texto que viene de datos o del panel se escapa antes de insertarse en HTML.
- CSV exportado con protección contra fórmulas (`=`, `+`, `-`, `@`).
- El panel no tiene login **a propósito**: un login solo en el navegador aparentaría seguridad que no existe.
