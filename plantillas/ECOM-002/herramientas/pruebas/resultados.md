# Resultados de pruebas automáticas · ECOM-002

Fecha (UTC): 2026-12-02 05:07 · Navegador: Chromium (Playwright) · Servidor: http://localhost:8770/

| Estado | Cantidad |
|---|---|
| SUPERADA | 106 |
| FALLIDA | 0 |
| NO EJECUTADA | 4 |


## A. Carga y vistas

| Prueba | Estado | Detalle |
|---|---|---|
| Vista #/ carga con un h1 | SUPERADA |  |
| Vista #/catalogo carga con un h1 | SUPERADA |  |
| Vista #/categoria/smartphones carga con un h1 | SUPERADA |  |
| Vista #/producto/KT-SP01 carga con un h1 | SUPERADA |  |
| Vista #/comparar carga con un h1 | SUPERADA |  |
| Vista #/favoritos carga con un h1 | SUPERADA |  |
| Vista #/carrito carga con un h1 | SUPERADA |  |
| Vista #/checkout carga con un h1 | SUPERADA |  |
| Vista #/perfil carga con un h1 | SUPERADA |  |
| Vista #/info/nosotros carga con un h1 | SUPERADA |  |
| Vista #/info/contacto carga con un h1 | SUPERADA |  |
| Vista #/info/preguntas carga con un h1 | SUPERADA |  |
| Vista #/info/privacidad carga con un h1 | SUPERADA |  |
| Vista #/info/terminos carga con un h1 | SUPERADA |  |
| Vista #/info/envios carga con un h1 | SUPERADA |  |
| Vista #/info/cambios carga con un h1 | SUPERADA |  |
| Vista #/info/garantias carga con un h1 | SUPERADA |  |
| Vista #/no-existe carga con un h1 | SUPERADA |  |
| Hay 8 categorías y al menos 32 productos | SUPERADA |  |
| Cada producto tiene los campos pedidos y su propio dibujo | SUPERADA |  |
| Las especificaciones de cada producto pertenecen a su categoría (no se inventan) | SUPERADA |  |
| Departamentos: 32 + Bogotá D.C. | SUPERADA |  |

## B. Búsqueda, filtros y orden

| Prueba | Estado | Detalle |
|---|---|---|
| Buscar por nombre desde el encabezado | SUPERADA |  |
| Buscar por marca (Sonari) devuelve solo esa marca | SUPERADA |  |
| Buscar por característica (OLED) encuentra productos | SUPERADA |  |
| Filtros combinados: categoría + marca + disponibilidad, con conteo correcto | SUPERADA |  |
| Filtro técnico (memoria RAM) se aplica al marcar la casilla | SUPERADA |  |
| Chip de filtro se quita y "Limpiar todos" limpia | SUPERADA |  |
| Estado vacío con búsqueda sin resultados | SUPERADA |  |
| Ordenar por precio-asc | SUPERADA |  |
| Ordenar por precio-desc | SUPERADA |  |
| Ordenar por descuento y por novedades no rompe la vista | SUPERADA |  |

## C. Detalle, carrito, favoritos y checkout

| Prueba | Estado | Detalle |
|---|---|---|
| Detalle: pestañas, solo specs que aplican y relacionados | SUPERADA |  |
| Agregar al carrito desde el detalle y persistir tras recargar | SUPERADA |  |
| Cambiar cantidad y respetar el stock disponible | SUPERADA |  |
| Cálculo: subtotal, cupón KUBIK10, envío y total con enteros | SUPERADA |  |
| Cupón inválido muestra error y no descuenta | SUPERADA |  |
| Producto agotado no se puede agregar | SUPERADA |  |
| Quitar línea del carrito | SUPERADA |  |
| Favoritos: guardar, ver y pasar al carrito | SUPERADA |  |
| Checkout: valida campos vacíos e inválidos | SUPERADA |  |
| Checkout: paso 2 y volver atrás conserva los datos | SUPERADA |  |
| Checkout: no pide datos de tarjeta | SUPERADA |  |
| Checkout: confirmación marcada como DEMOSTRACIÓN y registrada solo en el navegador | SUPERADA |  |

## D. Comparador

| Prueba | Estado | Detalle |
|---|---|---|
| Agregar 4 productos y bloquear el quinto | SUPERADA |  |
| La tabla usa solo specs de la categoría y no inventa valores | SUPERADA |  |
| "Solo diferencias" reduce filas | SUPERADA |  |
| Quitar un producto y limpiar la comparación | SUPERADA |  |

## E. Panel administrativo demo

| Prueba | Estado | Detalle |
|---|---|---|
| El panel se identifica como demostración sin contraseña | SUPERADA |  |
| Editar precio en línea se refleja en la tienda | SUPERADA |  |
| Ocultar producto lo saca de la tienda | SUPERADA |  |
| Crear producto con validación | SUPERADA |  |
| Editar producto existente | SUPERADA |  |
| Cambiar estado de un pedido demo | SUPERADA |  |
| Exportar pedidos a CSV | SUPERADA |  |
| Guardar configuración de la tienda | SUPERADA |  |

## F. Responsive (sin scroll horizontal)

| Prueba | Estado | Detalle |
|---|---|---|
| 375px · #/ | SUPERADA |  |
| 375px · #/catalogo | SUPERADA |  |
| 375px · #/producto/KT-PC02 | SUPERADA |  |
| 375px · #/comparar | SUPERADA |  |
| 375px · #/carrito | SUPERADA |  |
| 375px · #/checkout | SUPERADA |  |
| 375px · #/info/terminos | SUPERADA |  |
| 375px · admin.html | SUPERADA |  |
| 390px · #/ | SUPERADA |  |
| 390px · #/catalogo | SUPERADA |  |
| 390px · #/producto/KT-PC02 | SUPERADA |  |
| 390px · #/comparar | SUPERADA |  |
| 390px · #/carrito | SUPERADA |  |
| 390px · #/checkout | SUPERADA |  |
| 390px · #/info/terminos | SUPERADA |  |
| 390px · admin.html | SUPERADA |  |
| 768px · #/ | SUPERADA |  |
| 768px · #/catalogo | SUPERADA |  |
| 768px · #/producto/KT-PC02 | SUPERADA |  |
| 768px · #/comparar | SUPERADA |  |
| 768px · #/carrito | SUPERADA |  |
| 768px · #/checkout | SUPERADA |  |
| 768px · #/info/terminos | SUPERADA |  |
| 768px · admin.html | SUPERADA |  |
| 1280px · #/ | SUPERADA |  |
| 1280px · #/catalogo | SUPERADA |  |
| 1280px · #/producto/KT-PC02 | SUPERADA |  |
| 1280px · #/comparar | SUPERADA |  |
| 1280px · #/carrito | SUPERADA |  |
| 1280px · #/checkout | SUPERADA |  |
| 1280px · #/info/terminos | SUPERADA |  |
| 1280px · admin.html | SUPERADA |  |
| 1440px · #/ | SUPERADA |  |
| 1440px · #/catalogo | SUPERADA |  |
| 1440px · #/producto/KT-PC02 | SUPERADA |  |
| 1440px · #/comparar | SUPERADA |  |
| 1440px · #/carrito | SUPERADA |  |
| 1440px · #/checkout | SUPERADA |  |
| 1440px · #/info/terminos | SUPERADA |  |
| 1440px · admin.html | SUPERADA |  |

## G. Calidad y accesibilidad

| Prueba | Estado | Detalle |
|---|---|---|
| Enlaces internos (#/) apuntan a rutas existentes | SUPERADA |  |
| Archivos enlazados (admin, favicon, OG, robots, sitemap, 404) existen | SUPERADA |  |
| Enlace "Saltar al contenido" es el primer foco y lleva al contenido | SUPERADA |  |
| Los botones de acción tienen nombre accesible | SUPERADA |  |
| Las imágenes y SVG decorativos no ensucian el lector de pantalla | SUPERADA |  |
| El foco con teclado es visible (outline) en los primeros 15 elementos | SUPERADA |  |
| Escape cierra el menú móvil y devuelve el foco | SUPERADA |  |
| Pestañas del panel se manejan con flechas | SUPERADA |  |
| Movimiento reducido: no hay animaciones largas | SUPERADA |  |
| Sin errores de JavaScript, de consola ni recursos rotos en toda la corrida | SUPERADA |  |

## H. No automatizado

| Prueba | Estado | Detalle |
|---|---|---|
| Lectores de pantalla reales (NVDA, VoiceOver) | NO EJECUTADA | requiere prueba manual |
| Safari / iOS y Firefox | NO EJECUTADA | solo se probó con Chromium |
| Conexión real a Supabase o pasarela de pagos | NO EJECUTADA | la plantilla no está conectada; el SQL se probó aparte en Postgres local con autenticación simulada |
| Despliegue en Netlify (encabezados y CSP en vivo) | NO EJECUTADA | no hay acceso a Netlify desde este entorno |
