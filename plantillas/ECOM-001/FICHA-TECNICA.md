# Ficha técnica · ECOM-001 (versión final auditada)

| Campo | Valor |
|---|---|
| Código | ECOM-001 |
| Tipo | Tienda virtual de moda (catálogo, carrito, favoritos y compra demostrativa) |
| Marca de ejemplo | BRAVA Studio (ficticia) |
| Tecnología | HTML5, CSS3 y JavaScript sin librerías ni compilación |
| Alojamiento | Netlify (incluye `netlify.toml` y `404.html`) o cualquier hosting estático; también abre con doble clic |
| Fuentes | Anton (títulos) y Archivo (texto) de Google Fonts, con respaldo Impact y system-ui |
| Paleta | #211C25 ciruela · #F2EEE8 marfil · #B8D943 lima (acento) · #A69BA6 malva · #FFFFFF |
| Imágenes | 0 fotografías. Prendas en SVG generado por código (15 siluetas, 5 estampados, 10 colores, 3 vistas). Imagen para redes propia (`og-brava.png`) |
| Peso | ≈155 KB de código sin comprimir |
| Configuración | Un solo archivo editable: `js/data.js` (marca, logo, datos legales, envíos, productos, tallas) |
| Almacenamiento | localStorage: `brava-carrito` y `brava-favoritos`, validados al leerlos y sincronizados entre pestañas. No guarda datos personales |
| Pagos | Ninguno. Métodos de pago solo ilustrativos |
| Seguridad (Netlify) | CSP sin scripts externos, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| Pruebas | 101 de 101 comprobaciones automáticas (Chromium) a 375, 768, 1024 y 1280 px. Ver `INFORME-QA.md` |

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
- **Checkout demostrativo en 3 pasos**
  - Datos, entrega y «Revisa y paga» con botones Editar.
  - Celular colombiano (acepta +57) y 33 departamentos.
  - Recoger en tienda.
  - Envío gratis solo para el método estándar.
  - Aceptación obligatoria y protección contra doble envío.
  - Confirmación con referencia `BRV-DEMO-####` que aclara que no hubo pago ni pedido.
- **Contenido adicional**
  - Sección Nosotros y newsletter demostrativo.
  - Pie con colecciones, contacto, redes y enlaces legales.
  - Páginas legales que se rellenan con `data.js`.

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
