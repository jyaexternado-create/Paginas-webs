# Ficha técnica · ECOM-001

| Campo | Valor |
|---|---|
| Código | ECOM-001 |
| Tipo | Tienda virtual de moda (catálogo + carrito + compra demostrativa) |
| Marca de ejemplo | BRAVA Studio (ficticia) |
| Tecnología | HTML5, CSS3 y JavaScript sin librerías ni compilación |
| Alojamiento | Cualquier hosting estático (Netlify, Vercel, GitHub Pages); también abre con doble clic |
| Fuentes | Anton (títulos) y Archivo (texto), Google Fonts, con respaldo Impact / system-ui |
| Paleta | #211C25 ciruela · #F2EEE8 marfil · #B8D943 lima (acento) · #A69BA6 malva · #FFFFFF |
| Imágenes | 0 fotografías. Prendas dibujadas en SVG por código (15 siluetas, 5 estampados, 10 colores, 3 vistas) |
| Peso | ≈140 KB de código sin comprimir (HTML + CSS + JS), sin imágenes que descargar |
| Datos | Un solo archivo editable: `js/data.js` |
| Almacenamiento | localStorage del navegador: `brava-carrito`, `brava-favoritos`. No guarda datos personales |
| Pagos | Ninguno. Métodos de pago solo ilustrativos |

## Funciones

- Franja promocional rotativa y aviso de demostración.
- Cabecera fija con menú, buscador (desplegable en móvil), favoritos y carrito con contador.
- Hero con composición de prendas, cinta animada y beneficios.
- Catálogo de 20 productos en 5 categorías y 3 colecciones.
- Filtros por categoría, talla, color y rango de precio (combinables, con chips para quitarlos). En móvil van en un panel lateral.
- Orden por relevancia, más nuevos, precio ascendente y descendente.
- Búsqueda sin tildes por nombre, descripción, categoría, colección y color.
- Estado vacío con botón para borrar filtros.
- Etiquetas: Nuevo, % de descuento, Más vendido, Edición limitada, Pocas unidades y Agotado.
- Detalle en ventana: vistas frente, espalda y detalle; color que cambia el dibujo; talla; cantidad (1 a 10); disponibilidad; guía de tallas; envíos; cambios y devoluciones; productos relacionados.
- No deja añadir al carrito sin color y talla.
- Carrito lateral: variantes, cantidad, eliminar, vaciar con doble confirmación, subtotal, ahorro, envío, total, barra de envío gratis y botón para seguir comprando.
- Favoritos con vista vacía y llena.
- Compra en 3 pasos (datos, entrega, pago) con validación por campo:
  - Celular colombiano.
  - 33 departamentos.
  - Opción de recoger en tienda que oculta la dirección.
  - Aceptación obligatoria.
  - Sin doble envío.
- La confirmación muestra una referencia `BRV-DEMO-####`, dice expresamente que no hubo pago ni pedido y luego vacía el carrito y borra el formulario.
- Nosotros (historia, pilares y cifras), newsletter demostrativo y pie con colecciones, contacto, redes, privacidad y condiciones.

## Accesibilidad

- Enlace «Saltar al contenido».
- Paneles con `<dialog>` nativo: atrapan el foco, se cierran con Escape y devuelven el foco al botón que los abrió.
- Filtros y variantes con radios y casillas reales, que se recorren con teclado y flechas.
- `aria-pressed` en favoritos y miniaturas, `aria-live` en contadores y avisos, y `aria-invalid` con mensajes de error enlazados.
- Contraste AA en textos. Los textos secundarios usan #5F5562, no el malva.
- Foco visible en lima con borde ciruela.
- Avisos en pantalla en lugar de `alert()`.
- Con `prefers-reduced-motion` se detienen la cinta, la franja rotativa y las transiciones.

## Compatibilidad

Navegadores actuales (Chrome, Edge, Firefox, Safari). Requisitos:

- `<dialog>`: Safari 15.4 o superior.
- `:has()` para el fondo del panel de filtros: Firefox 121 o superior. En navegadores anteriores los filtros funcionan igual, pero sin el fondo oscuro.
