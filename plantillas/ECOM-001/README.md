# ECOM-001 · Tienda virtual de moda

Plantilla de JSA Ztudio para vender ropa, calzado o accesorios en línea. Incluye catálogo con filtros, detalle de producto con variantes, carrito, favoritos y una compra **de demostración**.

Viene con una marca **ficticia**: *BRAVA Studio* (ropa urbana, Bogotá). Productos, precios, existencias, historia, cifras, correo (dominio reservado `.example`) y teléfono son inventados. Las prendas son **ilustraciones SVG originales** generadas por código; no hay fotografías externas.

> Esta plantilla **no cobra dinero, no crea pedidos y no envía datos a ningún servidor**. Para vender de verdad hay que conectarla a una pasarela o plataforma (ver «Pasar a tienda real»).

## Archivos

```
ECOM-001/
├─ index.html                 estructura de la tienda y de los paneles
├─ politica-privacidad.html   modelo de política (Ley 1581 de 2012)
├─ condiciones-compra.html    modelo de condiciones (Ley 1480 de 2011)
├─ css/styles.css             estilos; colores y fuentes en :root
├─ js/data.js                 marca, colecciones, categorías, colores y 20 productos  ← lo que se edita por cliente
├─ js/utils.js                formato de pesos, almacenamiento, avisos, iconos
├─ js/illustrations.js        dibuja las prendas en SVG (frente, espalda, detalle)
├─ js/cart.js                 carrito (localStorage)
├─ js/favorites.js            favoritos (localStorage)
├─ js/checkout.js             compra demostrativa en 3 pasos
├─ js/main.js                 catálogo, filtros, detalle, menú, newsletter
├─ assets/icons/favicon.svg
├─ README.md · FICHA-TECNICA.md · INFORME-QA.md
```

## Ver la tienda

Doble clic en `index.html` funciona (los scripts no son módulos). Para probar como en internet: `python -m http.server` en la carpeta y abrir `http://localhost:8000`.

## Publicar en Netlify

Arrastre la carpeta (o el ZIP descomprimido) a **app.netlify.com → Add new site → Deploy manually**. No necesita compilación ni configuración.

## Personalizar para un cliente

1. Copie la carpeta y renómbrela con el nombre del cliente.
2. En **`js/data.js`** cambie: `marca` (nombre, franja, hero, historia, contacto, redes), `colecciones`, `categorias`, `colores` y `productos`. Para agregar un producto copie un bloque `{ id: 'BRV-0xx', ... }` con un `id` nuevo.
3. **Fotos reales de producto:** hoy cada prenda se dibuja con `B.ilustracion()`. Para usar fotos, agregue al producto un campo `imagenes: { frente: 'assets/productos/xxx.webp', ... }` y en `main.js` reemplace las llamadas a `B.ilustracion(p, color, vista)` por un `<img>` con esa ruta (tarjeta, detalle, carrito, favoritos y resumen). Tamaño sugerido 1200×1500, WebP de menos de 200 KB.
4. **Colores y fuentes:** variables al inicio de `css/styles.css` (`--ciruela`, `--marfil`, `--lima`, `--malva`, `--f-titulo`, `--f-texto`). Si cambia fuentes, cambie el enlace de Google Fonts en los 3 HTML.
5. En el `<head>` de `index.html`: `title`, `description`, etiquetas `og:` y **borre `robots noindex`** al publicar el sitio real.
6. Revise con el cliente la política de privacidad y las condiciones de compra (son modelos, no asesoría a la medida).

## Pasar a tienda real

El carrito ya calcula subtotales, envío y total. Lo que falta para vender es **cobrar y registrar el pedido**, y eso siempre lo hace un servicio externo:

| Opción | Cuándo conviene |
|---|---|
| Wompi, ePayco o Mercado Pago (botón o enlace de pago) | Catálogo pequeño, el cliente gestiona pedidos por WhatsApp o correo |
| Shopify, Tiendanube o WooCommerce | Inventario real, muchas referencias, facturación y envíos integrados |
| Plantilla «tienda con pedidos» de JSA Ztudio (Supabase) | Guardar pedidos en una base de datos propia |

En `js/checkout.js`, la función `confirmar()` es el punto donde se enviaría el pedido a ese servicio. Nunca pida datos de tarjeta en la página: el pago se hace en la página segura de la pasarela.

`modoDemostracion: false` en `data.js` oculta la línea «Tienda de demostración» de la franja. Los demás avisos de demostración (checkout, confirmación, newsletter, pie) se quitan a mano **solo** cuando la tienda ya esté conectada a un servicio real.

## Newsletter

Es demostrativo: valida el correo y dice claramente que no se registró. Para usarlo de verdad, conecte Mailchimp, Brevo o Netlify Forms (agregue `data-netlify="true"` al formulario y quite el `preventDefault` de `prepararNewsletter()`).
