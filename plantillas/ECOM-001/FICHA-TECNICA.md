# Ficha técnica · ECOM-001 (versión auditada + panel del vendedor)

| Campo | Valor |
|---|---|
| Código | ECOM-001 |
| Tipo | Tienda virtual de moda (catálogo, carrito, favoritos, compra en 3 pasos) con panel del vendedor |
| Marca de ejemplo | BRAVA Studio (ficticia) |
| Tecnología | HTML5, CSS3 y JavaScript sin compilación. Solo en modo conectado carga supabase-js 2.45.4 (jsDelivr) |
| Alojamiento | Netlify (incluye `netlify.toml` y `404.html`) o cualquier hosting estático; también abre con doble clic |
| Fuentes | Anton (títulos) y Archivo (texto) de Google Fonts, con respaldo Impact y system-ui |
| Paleta | #211C25 ciruela · #F2EEE8 marfil · #B8D943 lima (acento) · #A69BA6 malva · #FFFFFF |
| Imágenes | 0 fotografías. Prendas en SVG generado por código (15 siluetas, 5 estampados, 10 colores, 3 vistas). Imagen para redes propia (`og-brava.png`) |
| Peso | ≈225 KB de código sin comprimir (tienda + panel) |
| Configuración | Panel del vendedor (`/admin`) y `js/data.js` para valores iniciales, colores, categorías y la conexión a Supabase |
| Base de datos (opcional) | Supabase: tablas `productos`, `ajustes`, `pedidos`, `vendedores`; permisos por filas; función `crear_pedido` que recalcula precios en el servidor; fotos en Storage. Todo en `supabase.sql` |
| Almacenamiento en el navegador | `brava-carrito` y `brava-favoritos`. En modo demostración también `brava-demo-tienda` (cambios del panel) y `brava-demo-pedidos` (pedidos de prueba, incluidos los datos que se escriban en el checkout, solo en ese navegador) |
| Pagos | Ninguno. Ni en modo conectado: el pedido se registra sin cobro y el pago se coordina aparte |
| Seguridad (Netlify) | CSP que solo permite scripts propios, jsDelivr y `*.supabase.co`; `nosniff`, `Referrer-Policy`, `Permissions-Policy`; `/admin` con `noindex` y sin caché |
| Pruebas | Tienda 107/107, panel 45/45, modo conectado con cliente simulado 19/19 y SQL en PostgreSQL local. No se probó contra un proyecto real de Supabase. Ver `INFORME-QA.md` |

## Funciones

- **Cabecera y portada**
  - Franja promocional rotativa con aviso de demostración.
  - Cabecera fija con menú móvil, buscador, favoritos y carrito con contador.
  - Hero con prendas destacadas, cinta animada y beneficios.
- **Catálogo**
  - Guía «Cómo comprar» en 3 pasos.
  - 20 productos, 5 categorías y 3 colecciones.
  - Filtros combinables por categoría, talla, color y precio, con chips para quitarlos (panel lateral en móvil).
  - Orden por relevancia, más nuevos y precio ascendente o descendente.
  - Búsqueda sin tildes.
  - Estado vacío.
- **Detalle de producto**
  - Vistas frente, espalda y detalle; el color cambia el dibujo.
  - Talla obligatoria, cantidad y disponibilidad.
  - Guía de tallas, envíos, cambios y productos relacionados.
  - En móvil, el botón de compra queda fijo.
  - Enlace directo `#p/ID` para compartir.
- **Carrito y favoritos**
  - Carrito lateral con color, talla, precio anterior y ahorro.
  - Subtotal, envío estándar o gratis, total y barra de envío gratis.
  - Vaciar con doble confirmación.
  - Favoritos con vista vacía y llena.
- **Checkout en 3 pasos**
  - Datos, entrega y «Revisa y confirma» con botones Editar.
  - Celular colombiano (acepta +57) y 33 departamentos.
  - Recoger en tienda.
  - Envío gratis solo para el método estándar.
  - Aceptación obligatoria y protección contra doble envío.
  - Demostración: confirmación que aclara que no hubo pago y que el pedido de prueba quedó solo en ese navegador.
  - Conectado: «Recibimos tu pedido» con número (#1001…), sin cobro; si falta existencia, avisa sin borrar el formulario.
- **Contenido adicional**
  - Sección Nosotros y newsletter demostrativo.
  - Pie con colecciones, contacto, redes y enlaces legales.
  - Páginas legales que se rellenan con `data.js`.

- **Panel del vendedor** (`admin.html` / `/admin`)
  - Entrada con correo y contraseña (Supabase) o clave de demostración, con rótulo visible del modo.
  - Pedidos: resumen, filtro por estado, búsqueda, estado, pagado, notas internas, WhatsApp al cliente, imprimir, exportar CSV.
  - Productos: crear, editar, precio anterior, existencias, tallas, colores, foto, etiquetas, ocultar, eliminar; vista previa en vivo.
  - Datos de la tienda: marca, logo, portada, contacto, datos legales, envío gratis, días de cambio, métodos de entrega y pago.

## Accesibilidad

- Enlace para saltar al contenido.
- Paneles `<dialog>` que atrapan el foco, se cierran con Escape y devuelven el foco.
- El foco se conserva al editar el carrito, los favoritos o los filtros.
- Al abrir el detalle, el foco va al nombre del producto.
- Formularios con radios y casillas reales.
- `aria-pressed`, `aria-live` y `aria-invalid` con mensajes enlazados.
- Contraste AA.
- Respeta `prefers-reduced-motion`.
- Sin `alert()`.

## Compatibilidad

Navegadores actuales (Chrome, Edge, Firefox y Safari):

- `<dialog>` requiere Safari 15.4 o superior.
- El fondo oscuro del panel de filtros en móvil usa `:has()`, disponible desde Firefox 121. En versiones anteriores los filtros funcionan igual, pero sin ese fondo.
- Solo se probó en Chromium (ver `INFORME-QA.md`).
