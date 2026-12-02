# Informe de pruebas · ECOM-001

Fecha: 2 de diciembre de 2026 · Herramienta: Playwright con Chromium (headless) sobre un servidor local (`python -m http.server`). Las pruebas se ejecutaron después de aplicar las mejoras de la auditoría.

## Resultado (ronda con panel del vendedor)

| Suite | Resultado |
|---|---|
| Tienda (modo demostración) | **107 de 107** |
| Panel del vendedor (modo demostración, junto con la tienda) | **45 de 45** |
| Modo conectado con un cliente de Supabase **simulado** en memoria | **19 de 19** |
| Base de datos: `supabase.sql` en PostgreSQL local con funciones de Supabase simuladas | Todos los casos dieron lo esperado (abajo) |

Las 101 pruebas de la auditoría se conservaron (se ajustaron las del checkout al nuevo texto y número de pedido) y se agregaron las del panel. En la ronda se encontraron y corrigieron dos fallas: la pestaña «Datos de la tienda» se salía 45 px en móvil, y en modo conectado el sello «Demostración» no se ocultaba.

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
| Checkout | Errores del paso 1; correo inválido; Enter avanza de paso sin confirmar; celular con +57; dirección obligatoria; recoger en tienda oculta la dirección y es gratis; express cobra $22.000 aunque el estándar sea gratis; 33 departamentos; revisión con botón Editar que conserva lo escrito; sin campos de tarjeta; aceptación obligatoria y error que se borra al marcar; confirmación con «No se realizó ningún pago ni se envió un pedido real»; número de pedido; carrito vaciado | OK |
| Newsletter | Valida el correo y aclara que no se registró | OK |
| Teclado | Primer Tab a «Saltar al contenido»; Escape cierra menú, filtros y paneles; foco en carrito, favoritos y chips | OK |
| Rutas | index, privacidad, condiciones, 404, favicon, imagen para redes, CSS, legal.js y netlify.toml responden 200; datos legales rellenados desde `data.js`; sin anclas internas rotas | OK |
| Responsive | Sin desbordamiento horizontal a 375, 768, 1024 y 1280 px; menú, buscador y filtros en móvil; detalle sin desbordamiento; botón de compra visible sin desplazar en móvil | OK |
| Movimiento reducido | La cinta animada se detiene | OK |
| Consola | Sin errores de JavaScript ni diálogos nativos (`alert`/`confirm`) | OK |

Capturas revisadas: escritorio, tablet (inicio y tienda), móvil (inicio, filtros y detalle), detalle, carrito, checkout paso 3 y confirmación.

## Panel del vendedor (45 comprobaciones)

| Área | Comprobaciones | Resultado |
|---|---|---|
| Entrada | Pide sesión; rótulo de modo; contraseña incorrecta rechazada; clave demo entra; la sesión sigue al recargar; Salir vuelve a pedirla | OK |
| Pedidos | Estado vacío; un pedido hecho en la tienda aparece en el panel sin recargar; cliente, dirección, prenda, color, talla y total; resumen y burbuja; WhatsApp al cliente; estado, pagado y nota se guardan; filtro; búsqueda; CSV; borrar con doble confirmación | OK |
| Productos | 20 cargados; editor con datos; precio guardado; validaciones; referencia BRV-021 propuesta; vista previa; crear (21); ocultar | OK |
| Datos de la tienda | Correo inválido rechazado; guardar; restaurar originales | OK |
| Efecto en la tienda | Producto nuevo visible; oculto desaparece; precio editado; umbral de envío gratis y correo nuevos; 1 unidad = «Pocas unidades»; no deja pedir más de lo disponible; condiciones con los costos editados | OK |
| Otros | Editor y pestañas sin desbordamiento a 375 px; flechas cambian de pestaña; sin errores de consola ni diálogos nativos | OK |

## Modo conectado (19 comprobaciones, cliente simulado)

Se reemplazó la librería de Supabase por un cliente falso en memoria. Esto verifica **el código de la página**, no un proyecto real.

Tienda: lee productos y datos de la tienda desde la base; textos de pedido real (sin cobro) y sin sello de demostración; autorización de datos en la aceptación; envía a `crear_pedido` solo referencias, color, talla y cantidad (sin precios); un error de existencias se muestra sin borrar el formulario; confirmación «Recibimos tu pedido» con número; si la base no responde, muestra el catálogo base con aviso.

Panel: rótulo «Conectado» sin clave demo; contraseña incorrecta en español; un usuario que no es vendedor no entra; el vendedor ve el pedido y los 20 productos (incluido el oculto); estado, producto y datos de la tienda se guardan en las tablas correctas.

## Base de datos (`supabase.sql` en PostgreSQL local)

Con las funciones de autenticación de Supabase simuladas: el script se puede ejecutar dos veces; un visitante ve 19 productos visibles y 0 pedidos, y no puede editar productos ni ajustes ni insertar pedidos; un pedido válido da $191.800 (envío $12.000); envío gratis estándar en $269.700, express cobra $22.000, recoger $0; se rechazan color inválido, agotado, correo, celular, dirección faltante y 11 unidades; existencias: pedir 3 de 2 falla, 2 pasa y queda agotado; cancelar devuelve existencias; un usuario que no es vendedor ve 0 pedidos y no edita; el vendedor (correo sin importar mayúsculas) ve pedidos, oculta productos y cambia ajustes.

## Lo que NO se probó

- **Un proyecto real de Supabase** (inicio de sesión real, Storage para fotos, red). Los pasos para hacerlo están en `GUIA-SUPABASE.md`; conviene hacer un pedido de prueba al conectarlo.

- Navegadores Safari y Firefox, y dispositivos físicos. Solo se usó Chromium.
- Lectores de pantalla reales (NVDA, VoiceOver) y auditorías axe o Lighthouse.
- Los encabezados de `netlify.toml` (CSP y caché). El servidor local no los aplica, así que se verifican después de publicar en Netlify. La CSP solo permite scripts propios y Google Fonts, que es lo que usa la página.
- La sincronización entre pestañas (evento `storage`): está programada pero no se automatizó.
- La velocidad en una red real.
