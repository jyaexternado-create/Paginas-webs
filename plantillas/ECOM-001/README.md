# ECOM-001 · Tienda virtual de moda

Plantilla de JSA Ztudio para vender ropa, calzado o accesorios en línea. Incluye:

- Catálogo con filtros.
- Detalle de producto con variantes.
- Carrito y favoritos.
- Compra en 3 pasos (de demostración, o pedido registrado si se conecta Supabase).
- **Panel del vendedor** (`admin.html` o `/admin`): pedidos con estado, productos, precios, existencias y datos de la tienda.

Trae una marca **ficticia**, *BRAVA Studio* (ropa urbana, Bogotá). Son inventados los productos, precios, existencias, historia, NIT, correo (dominio reservado `.example`) y teléfono. Las prendas son **ilustraciones SVG originales** generadas por código; no hay fotografías de terceros.

> **Nunca cobra dinero ni pide datos de tarjeta.** Tal como viene (modo demostración) no envía nada a ningún servidor: los pedidos de prueba y los cambios del panel quedan solo en el navegador. Para recibir pedidos reales se conecta Supabase (gratis para empezar): ver `GUIA-SUPABASE.md`. Lo demás que falta para vender está en `LIMITACIONES.md`.

## Panel del vendedor

Abra `admin.html` (en Netlify también `/admin`).

- **Modo demostración:** correo `demo@brava.example`, clave `demo1234` (se cambian en `config.panelDemo`). Los cambios se ven en la tienda del mismo navegador y se pueden deshacer con «Restaurar datos originales». No es seguro: solo sirve para mostrar.
- **Modo conectado:** cada vendedor entra con su correo y contraseña de Supabase. Pasos en `GUIA-SUPABASE.md`.

Qué hace: ver pedidos (estado, pagado, notas internas, WhatsApp al cliente, imprimir, exportar CSV), crear y editar productos (precio, precio anterior, existencias, tallas, colores, foto, ocultar) y editar los datos de la tienda (nombre, logo, portada, contacto, datos legales, envíos y textos de pago).

## Archivos

```
ECOM-001/
├─ index.html                 tienda y paneles (carrito, favoritos, detalle, checkout)
├─ politica-privacidad.html   modelo de política (Ley 1581 de 2012)
├─ condiciones-compra.html    modelo de condiciones (Ley 1480 de 2011)
├─ 404.html                   página de error para Netlify
├─ admin.html                 panel del vendedor
├─ netlify.toml               encabezados de seguridad, caché y ruta /admin
├─ supabase.sql               base de datos lista para pegar en Supabase
├─ herramientas/              generar-sql.js y supabase-esquema.sql
├─ css/styles.css             estilos; colores y fuentes en :root
├─ css/admin.css              estilos del panel
├─ js/data.js                 ← LO QUE SE EDITA POR CLIENTE: marca, logo, envíos, productos…
├─ js/fuente.js               origen de los datos: demostración (navegador) o Supabase
├─ js/admin.js                panel del vendedor
├─ js/utils.js                formato de pesos, almacenamiento, avisos, iconos
├─ js/illustrations.js        dibuja las prendas en SVG (frente, espalda, detalle)
├─ js/cart.js                 carrito (localStorage)
├─ js/favorites.js            favoritos (localStorage)
├─ js/checkout.js             compra en 3 pasos (demostración o pedido real sin cobro)
├─ js/main.js                 catálogo, filtros, detalle, menú, newsletter
├─ js/legal.js                rellena las páginas legales con los datos de data.js
├─ assets/icons/favicon.svg · assets/og-brava.png (imagen para redes)
└─ README · GUIA-SUPABASE · FICHA-TECNICA · INFORME-AUDITORIA · INFORME-QA · LIMITACIONES (.md)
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

Casi todo se puede cambiar desde el **panel del vendedor**. Lo que el panel no cubre, y los valores iniciales, están en **`js/data.js`**:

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
- **Fotos reales de producto:** súbalas desde el panel (campo «Foto» del editor de producto) o ponga `imagen: 'assets/productos/xxx.webp'` en el producto en `data.js`. La foto reemplaza el dibujo en toda la tienda. Tamaño sugerido: 1200×1500, WebP o JPG de menos de 300 KB.
- **Modo demostración:** `config.modoDemostracion: false` oculta la línea «Tienda de demostración» de la franja. Los avisos del checkout y la confirmación cambian solos cuando Supabase está conectado. Los del newsletter y el pie se quitan a mano.
- **Revisión legal:** revise con el cliente la política de privacidad y las condiciones de compra. Son modelos, no asesoría a la medida.

## Enlace directo a un producto

`index.html#p/BRV-003` abre el detalle de ese producto. Sirve para compartirlo por WhatsApp o redes. No crea una página indexable en Google (ver `LIMITACIONES.md`).

## Pasar a tienda real

1. Conecte Supabase con `GUIA-SUPABASE.md`: los pedidos llegan al panel, con precios recalculados en el servidor y existencias que se descuentan.
2. El pago se coordina por fuera (contra entrega, transferencia o enlace de pago). Si el cliente quiere pago en línea, se conecta una pasarela (Wompi, ePayco, Mercado Pago) en su página segura. Nunca pida datos de tarjeta en esta página.
3. Ponga `config.modoDemostracion: false` y revise los textos legales. Los avisos del checkout y la confirmación cambian solos al conectar Supabase.

## Newsletter

Es demostrativo: valida el correo y dice claramente que no lo registró. Para usarlo de verdad, conecte Mailchimp o Brevo. Otra opción es Netlify Forms: agregue `data-netlify="true"` y `name` al formulario, y quite el `preventDefault` de `prepararNewsletter()`.
