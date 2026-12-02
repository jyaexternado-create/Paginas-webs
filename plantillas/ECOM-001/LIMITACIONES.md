# Limitaciones · qué necesita servicios externos

ECOM-001 viene en **modo demostración**: todo ocurre en el navegador. Con Supabase conectado (`GUIA-SUPABASE.md`) ya registra pedidos reales y se administra desde el panel. Aun así, estas piezas necesitan otros servicios:

| Función | Estado en la plantilla | Qué se necesita |
|---|---|---|
| Cobrar | Métodos de pago ilustrativos; no cobra ni pide tarjeta | Pasarela (Wompi, ePayco, Mercado Pago) o plataforma (Shopify, Tiendanube, WooCommerce) |
| Registrar pedidos | Demostración: el pedido de prueba queda solo en el navegador. Conectado: se registra en Supabase y aparece en el panel | Proyecto de Supabase (plan gratuito para empezar; se pausa tras ~1 semana sin uso) |
| Inventario | Existencias por producto editables en el panel; con Supabase se descuentan al pedir y vuelven al cancelar | Existencias por talla y color requieren ampliar la base de datos o una plataforma |
| Precios y productos | Se editan en el panel (en demostración, solo en ese navegador) | Supabase para que los cambios se vean en todos lados. Colores, categorías y colecciones nuevas se agregan en `data.js` |
| Correos de confirmación | No existen; el vendedor revisa el panel y escribe por WhatsApp | Servicio de correo transaccional (de la plataforma, Brevo, Resend) |
| Newsletter | Valida el correo y dice que no lo registró | Mailchimp, Brevo o Netlify Forms |
| Envíos y guías | Costos fijos de ejemplo | Transportadora o integrador (Coordinadora, Servientrega, Mipaquete) |
| Facturación electrónica | No existe | Proveedor autorizado por la DIAN |
| Fotos de producto | Ilustraciones SVG originales | Fotos reales del cliente (recomendado en moda) |
| Cuentas de cliente | No existen (solo cuentas de vendedor); el carrito vive en el navegador | Plataforma o backend con autenticación |
| Textos legales | Modelos de ejemplo | Revisión jurídica con los datos reales del vendedor |
| Posicionamiento en Google | `noindex` activado y productos sin página propia indexable | Quitar `noindex`, dominio propio, `canonical` y, para SEO por producto, páginas por producto o una plataforma |
