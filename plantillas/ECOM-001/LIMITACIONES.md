# Limitaciones · qué necesita servicios externos

ECOM-001 es una **demostración funcional**: todo ocurre en el navegador del visitante. Para vender de verdad faltan estas piezas:

| Función | Estado en la plantilla | Qué se necesita |
|---|---|---|
| Cobrar | Métodos de pago ilustrativos; no cobra ni pide tarjeta | Pasarela (Wompi, ePayco, Mercado Pago) o plataforma (Shopify, Tiendanube, WooCommerce) |
| Registrar pedidos | La confirmación es simulada; nada sale del navegador | Backend o base de datos (por ejemplo Supabase, o la plantilla «tienda con pedidos» de JSA Ztudio), o envío del pedido por correo o WhatsApp |
| Inventario | Disponibilidad fija en `data.js` | Inventario en una plataforma o base de datos que descuente unidades |
| Precios y productos | Se editan a mano en `data.js` | Panel de administración (lo trae cualquier plataforma de e-commerce) |
| Correos de confirmación | No existen | Servicio de correo transaccional (de la plataforma, Brevo, Resend) |
| Newsletter | Valida el correo y dice que no lo registró | Mailchimp, Brevo o Netlify Forms |
| Envíos y guías | Costos fijos de ejemplo | Transportadora o integrador (Coordinadora, Servientrega, Mipaquete) |
| Facturación electrónica | No existe | Proveedor autorizado por la DIAN |
| Fotos de producto | Ilustraciones SVG originales | Fotos reales del cliente (recomendado en moda) |
| Cuentas de cliente | No existen; el carrito vive en el navegador | Plataforma o backend con autenticación |
| Textos legales | Modelos de ejemplo | Revisión jurídica con los datos reales del vendedor |
| Posicionamiento en Google | `noindex` activado y productos sin página propia indexable | Quitar `noindex`, dominio propio, `canonical` y, para SEO por producto, páginas por producto o una plataforma |
