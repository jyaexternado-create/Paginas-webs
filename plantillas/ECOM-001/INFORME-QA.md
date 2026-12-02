# Informe de pruebas · ECOM-001

Fecha: 2 de diciembre de 2026 · Herramienta: Playwright con Chromium (headless) sobre un servidor local (`python -m http.server`). Las pruebas se ejecutaron después de aplicar las mejoras de la auditoría.

## Resultado

**101 de 101 comprobaciones automáticas pasaron** en la ronda final.

Las 74 pruebas anteriores se conservaron y se agregaron 27 que cubren los errores corregidos en la auditoría.

Además, se revisaron capturas en escritorio (1280 px), tablet (768 px) y móvil (375 px). En esa revisión apareció un detalle: el error de la casilla de aceptación no se borraba al marcarla. Se corrigió y se añadió su prueba.

## Pruebas ejecutadas

| Área | Comprobaciones | Resultado |
|---|---|---|
| Carga | 20 productos; hero con 3 prendas; 3 colecciones; logo y beneficios generados desde `data.js` | OK |
| Búsqueda | «hoodie» (4); color «lima»; estado vacío; borrar filtros restaura 20 | OK |
| Filtros | Categoría; categoría + talla; + precio; color; chips activos; colección; tallas 35-38 y 39-43 presentes y funcionales; los 3 rangos de precio suman 20 sin duplicados; al quitar un chip el foco va al conteo | OK |
| Orden | Precio ascendente y descendente verificados con los valores; más nuevos; relevancia | OK |
| Detalle | Abre; el foco va al nombre; bloquea añadir sin variantes; vista espalda; el color cambia el dibujo; relacionados; enlace directo `#p/BRV-003` abre el producto y se limpia al cerrar | OK |
| Carrito | Añadir con variantes; contador; subtotal $179.800; +1 da $269.700 con envío estándar gratis; −1; total $191.800; eliminar; añadido directo; agotado deshabilitado; Escape cierra; el foco del teclado se conserva al cambiar cantidad | OK |
| Persistencia | Carrito y favoritos siguen tras recargar; un localStorage dañado no rompe la tienda; se limpian variantes inexistentes y productos agotados, y la cantidad se limita a 10 | OK |
| Favoritos | Contador; panel lleno; quitar; vista vacía | OK |
| Checkout | Errores del paso 1; correo inválido; Enter avanza de paso sin confirmar; celular con +57; dirección obligatoria; recoger en tienda oculta la dirección y es gratis; express cobra $22.000 aunque el estándar sea gratis; 33 departamentos; revisión con botón Editar que conserva lo escrito; sin campos de tarjeta; aceptación obligatoria y error que se borra al marcar; confirmación con «No se realizó ningún pago ni se creó un pedido real»; referencia BRV-DEMO; carrito vaciado; nombre ausente de localStorage | OK |
| Newsletter | Valida el correo y aclara que no se registró | OK |
| Teclado | Primer Tab a «Saltar al contenido»; Escape cierra menú, filtros y paneles; foco en carrito, favoritos y chips | OK |
| Rutas | index, privacidad, condiciones, 404, favicon, imagen para redes, CSS, legal.js y netlify.toml responden 200; datos legales rellenados desde `data.js`; sin anclas internas rotas | OK |
| Responsive | Sin desbordamiento horizontal a 375, 768, 1024 y 1280 px; menú, buscador y filtros en móvil; detalle sin desbordamiento; botón de compra visible sin desplazar en móvil | OK |
| Movimiento reducido | La cinta animada se detiene | OK |
| Consola | Sin errores de JavaScript ni diálogos nativos (`alert`/`confirm`) | OK |

Capturas revisadas: escritorio, tablet (inicio y tienda), móvil (inicio, filtros y detalle), detalle, carrito, checkout paso 3 y confirmación.

## Lo que NO se probó

- Navegadores Safari y Firefox, y dispositivos físicos. Solo se usó Chromium.
- Lectores de pantalla reales (NVDA, VoiceOver) y auditorías axe o Lighthouse.
- Los encabezados de `netlify.toml` (CSP y caché). El servidor local no los aplica, así que se verifican después de publicar en Netlify. La CSP solo permite scripts propios y Google Fonts, que es lo que usa la página.
- La sincronización entre pestañas (evento `storage`): está programada pero no se automatizó.
- La velocidad en una red real.
