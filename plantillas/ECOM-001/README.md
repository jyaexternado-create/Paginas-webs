# ECOM-001 · Tienda virtual de moda

Plantilla de JSA Ztudio para vender ropa, calzado o accesorios en línea. Incluye:

- Catálogo con filtros.
- Detalle de producto con variantes.
- Carrito y favoritos.
- Compra **de demostración** en 3 pasos.

Trae una marca **ficticia**, *BRAVA Studio* (ropa urbana, Bogotá). Son inventados los productos, precios, existencias, historia, NIT, correo (dominio reservado `.example`) y teléfono. Las prendas son **ilustraciones SVG originales** generadas por código; no hay fotografías de terceros.

> Esta plantilla **no cobra dinero, no crea pedidos y no envía datos a ningún servidor**. Lo que falta para vender de verdad está en `LIMITACIONES.md`.

## Archivos

```
ECOM-001/
├─ index.html                 tienda y paneles (carrito, favoritos, detalle, checkout)
├─ politica-privacidad.html   modelo de política (Ley 1581 de 2012)
├─ condiciones-compra.html    modelo de condiciones (Ley 1480 de 2011)
├─ 404.html                   página de error para Netlify
├─ netlify.toml               encabezados de seguridad y caché
├─ css/styles.css             estilos; colores y fuentes en :root
├─ js/data.js                 ← LO QUE SE EDITA POR CLIENTE: marca, logo, envíos, productos…
├─ js/utils.js                formato de pesos, almacenamiento, avisos, iconos
├─ js/illustrations.js        dibuja las prendas en SVG (frente, espalda, detalle)
├─ js/cart.js                 carrito (localStorage)
├─ js/favorites.js            favoritos (localStorage)
├─ js/checkout.js             compra demostrativa en 3 pasos
├─ js/main.js                 catálogo, filtros, detalle, menú, newsletter
├─ js/legal.js                rellena las páginas legales con los datos de data.js
├─ assets/icons/favicon.svg · assets/og-brava.png (imagen para redes)
└─ README · FICHA-TECNICA · INFORME-AUDITORIA · INFORME-QA · LIMITACIONES (.md)
```

## Instalación

No hay que instalar nada: no hay dependencias ni compilación.

- **Verla en su computador:** doble clic en `index.html`.
- **Probarla como en internet:** desde la carpeta ejecute `python -m http.server` y abra `http://localhost:8000`.

## Publicar en Netlify

1. Entre a **app.netlify.com → Add new site → Deploy manually**.
2. Arrastre la carpeta `ECOM-001` (o el ZIP descomprimido).
3. Netlify lee `netlify.toml` solo. Publica la carpeta tal cual y aplica los encabezados de seguridad.
4. Para usar un dominio propio: **Domain management → Add domain**.
5. Si va a ser una tienda real, quite `robots noindex` de `index.html` y agregue `canonical` y la URL completa de `og:image`. El comentario en el `<head>` indica dónde.

Si el cliente necesita cargar fuentes, scripts o imágenes de otro dominio (por ejemplo el botón de una pasarela), agréguelo a la línea `Content-Security-Policy` de `netlify.toml`.

## Personalizar para un cliente

Todo lo que normalmente cambia está en **`js/data.js`**:

| Qué | Dónde en `data.js` |
|---|---|
| Nombre, eslogan, mensajes de la franja | `marca.nombre`, `marca.eslogan`, `marca.franja` |
| Logotipo | `marca.logo`: texto y sufijo, o `imagen: 'assets/logo.svg'` para usar un archivo |
| Datos legales (razón social, NIT, ciudad) | `marca.legal` (aparecen en privacidad y condiciones) |
| Contacto, WhatsApp, horario, redes | `marca.contacto`, `marca.redes` |
| Beneficios y cinta animada | `marca.beneficios`, `marca.cinta` |
| Hero y sección Nosotros | `marca.hero` (incluye qué prendas muestra), `marca.historia` |
| Costos y métodos de envío | `config.metodosEntrega` (`gratisConUmbral` marca cuál se vuelve gratis) |
| Envío gratis y días de cambio | `config.envioGratisDesde`, `config.diasCambio` |
| Métodos de pago (texto ilustrativo) | `config.metodosPago` |
| Colecciones, categorías y colores | `colecciones`, `categorias`, `colores` |
| Orden de tallas en filtros | `ordenTallas` |
| Rangos de precio del filtro | `rangosPrecio` |
| Productos y precios | `productos`: copie un bloque `{ id: 'BRV-0xx', ... }` con un `id` nuevo |

Los textos que llevan `{envioGratis}` o `{diasCambio}` se completan solos con la configuración. Así, si cambia el umbral, se actualizan a la vez la franja, los beneficios, el carrito y las condiciones.

Otros cambios:

- **Colores y fuentes:** variables al inicio de `css/styles.css` (`--ciruela`, `--marfil`, `--lima`, `--malva`, `--f-titulo`, `--f-texto`). Si cambia las fuentes, cambie también el enlace de Google Fonts en los 4 HTML.
- **Textos del `<head>`:** `title`, `description` y `og:` de `index.html` se editan a mano, porque Google y las redes leen el HTML sin ejecutar JavaScript.
- **Imagen para redes:** reemplace `assets/og-brava.png` (1200×630) por una del cliente.
- **Títulos de sección** («Todo el catálogo», «Tres maneras de caminar la ciudad»…): están en `index.html`.
- **Fotos reales de producto:** agregue a cada producto `imagenes: { frente: 'assets/productos/xxx.webp' }`. Luego, en `main.js`, `cart.js`, `favorites.js` y `checkout.js`, cambie `B.ilustracion(...)` por un `<img>` con esa ruta. Tamaño sugerido: 1200×1500, WebP de menos de 200 KB.
- **Modo demostración:** `config.modoDemostracion: false` oculta la línea «Tienda de demostración» de la franja. Los demás avisos (checkout, confirmación, newsletter, pie) se quitan a mano **solo** cuando la tienda ya esté conectada a un servicio real.
- **Revisión legal:** revise con el cliente la política de privacidad y las condiciones de compra. Son modelos, no asesoría a la medida.

## Enlace directo a un producto

`index.html#p/BRV-003` abre el detalle de ese producto. Sirve para compartirlo por WhatsApp o redes. No crea una página indexable en Google (ver `LIMITACIONES.md`).

## Pasar a tienda real

El punto de conexión es la función `confirmar()` de `js/checkout.js`: ahí se enviaría el pedido a la pasarela, plataforma o base de datos elegida. Nunca pida datos de tarjeta en la página: el pago se hace en la página segura de la pasarela. Opciones y costos en `LIMITACIONES.md`.

## Newsletter

Es demostrativo: valida el correo y dice claramente que no lo registró. Para usarlo de verdad, conecte Mailchimp o Brevo. Otra opción es Netlify Forms: agregue `data-netlify="true"` y `name` al formulario, y quite el `preventDefault` de `prepararNewsletter()`.
