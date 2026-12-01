# Informe de QA · ECOM-001

Fecha: 1 de diciembre de 2026 · Herramienta: Playwright con Chromium (headless) sobre servidor local `python -m http.server`.

## Resultado

**74 de 74 comprobaciones automáticas pasaron** en la ronda final. En una primera ronda también pasaron todas, pero la revisión de capturas mostró 3 defectos visuales que se corrigieron antes de repetir la ronda:

1. En el detalle se veían los círculos de radio encima de las muestras de color.
2. El enlace «condiciones de compra» se partía dentro de la casilla de aceptación.
3. Los avisos quedaban detrás de los paneles abiertos.

## Qué se probó (automático)

| Área | Comprobaciones |
|---|---|
| Carga | 20 productos, hero con 3 prendas, 3 colecciones, rutas de privacidad, condiciones, favicon y CSS con respuesta 200 |
| Búsqueda | «hoodie» (4 resultados), búsqueda por color «lima», estado vacío y botón para borrar filtros |
| Filtros | Categoría; categoría + talla; categoría + talla + precio; color; chips activos; botón de colección que filtra el catálogo |
| Orden | Precio ascendente y descendente verificados con los valores; más nuevos; relevancia |
| Detalle | Abre la ventana; bloquea añadir sin variantes; vista espalda; el color cambia el dibujo; cantidad; relacionados |
| Carrito | Añadir con variantes; contador; subtotal $179.800; +1 da $269.700 con envío gratis; −1; total con envío $191.800; eliminar; añadido directo de un producto de talla y color únicos; producto agotado deshabilitado; Escape cierra |
| Persistencia | Carrito y favoritos siguen tras recargar la página |
| Favoritos | Contador, panel lleno, quitar y vista vacía |
| Checkout | Errores en el paso 1; correo inválido rechazado; dirección obligatoria; «recoger en tienda» oculta la dirección y deja el envío gratis; 33 departamentos; sin campos de tarjeta; aceptación obligatoria; el botón Confirmar se deshabilita mientras procesa (se pulsó dos veces sin fallos); confirmación con «No se realizó ningún pago ni se creó un pedido real»; referencia BRV-DEMO; carrito vaciado; nombre ausente de localStorage |
| Newsletter | Valida el correo y aclara que no se registró |
| Teclado | El primer Tab lleva a «Saltar al contenido»; Escape cierra el menú, los filtros y los paneles |
| Responsive | Sin desbordamiento horizontal a 375, 768 y 1280 px; menú, buscador y filtros en móvil; detalle sin desbordamiento en móvil |
| Movimiento reducido | La cinta animada se detiene |
| Consola | Sin errores de JavaScript ni diálogos nativos (`alert`/`confirm`) |

Revisión visual por capturas: escritorio, móvil, panel de filtros móvil, detalle (escritorio y móvil), carrito, checkout y confirmación.

## Qué NO se probó

- Safari, Firefox y dispositivos físicos: solo Chromium.
- Lectores de pantalla reales (NVDA, VoiceOver) y auditorías axe o Lighthouse.
- Velocidad en una red real ni puntaje de Lighthouse. El peso de ≈140 KB sin imágenes es una medida directa, no un puntaje.
- Comportamiento con localStorage bloqueado. El código lo contempla con try/catch, pero no se ejecutó ese caso.

## Limitaciones conocidas

- Sin fotos de producto: una tienda real vende mejor con fotos. Las ilustraciones sirven para la demostración y como respaldo.
- Cada producto no tiene su propia URL, así que no se puede compartir un enlace directo a una prenda ni indexarla por separado en Google.
- Existencias y precios son estáticos (`data.js`). No hay inventario real.

## Evaluación ponderada (0 a 100)

| Criterio | Peso | Nota (0–1) | Puntos | Justificación |
|---|---|---|---|---|
| Funcionalidad de e-commerce | 25 | 0,92 | 23,0 | Todo lo pedido funciona y está probado. Faltan las URL por producto |
| Diseño e identidad visual | 20 | 0,85 | 17,0 | Identidad propia y marcada. Sin fotos reales, que son clave en moda |
| Experiencia y responsive | 15 | 0,88 | 13,2 | Flujo claro en móvil y escritorio, sin desbordamiento. Solo probado en Chromium |
| Accesibilidad | 10 | 0,82 | 8,2 | Buenas bases (dialog, teclado, aria, contraste). Sin auditoría con lector de pantalla |
| Rendimiento | 10 | 0,85 | 8,5 | Liviano y sin imágenes. No se midió con Lighthouse |
| Código y facilidad de personalización | 10 | 0,88 | 8,8 | Datos en un archivo, módulos separados, sin dependencias |
| Honestidad y seguridad | 5 | 1,00 | 5,0 | Sin cobros, sin datos de tarjeta, sin datos guardados y con avisos claros |
| Documentación | 5 | 0,90 | 4,5 | README, ficha y QA; guía para pasar a tienda real |
| **Total** | **100** | | **88,2** | **88 / 100** |
