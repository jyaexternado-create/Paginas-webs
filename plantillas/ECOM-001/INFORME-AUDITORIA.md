# Informe de auditoría · ECOM-001 BRAVA Studio

Fecha: 2 de diciembre de 2026. Se trabajó sobre el código existente.

- **Se conservó:** paleta, tipografías (Anton y Archivo), estructura e ilustraciones.
- **No se agregó:** ninguna dependencia ni servicio externo.

## Errores encontrados y corregidos

| # | Problema | Efecto | Solución |
|---|---|---|---|
| 1 | Pulsar Enter en un campo del paso 1 o 2 del checkout enviaba el formulario completo | Saltaba a validar el paso 3 y llevaba el foco a una casilla oculta | Enter ahora valida el paso actual y avanza |
| 2 | Las tallas de las medias (35-38 y 39-43) no aparecían en el filtro de talla | No se podía filtrar ese producto por talla | Las tallas del filtro salen de los productos y se ordenan con `ordenTallas` en `data.js` |
| 3 | Si localStorage tenía un valor dañado (texto u objeto en lugar de lista), el carrito y los favoritos fallaban | Error de JavaScript y tienda sin carrito | `B.leerLista()` valida el dato; el carrito descarta colores o tallas inexistentes, productos agotados, líneas repetidas y cantidades inválidas |
| 4 | El envío gratis por umbral también volvía gratis el envío express | Cálculo poco realista | El envío gratis aplica solo a los métodos con `gratisConUmbral: true` (el estándar). El precio de cada método se actualiza en el checkout |
| 5 | El celular con prefijo `+57` se rechazaba | Error de validación con un dato válido | Se acepta `+57`, `57`, espacios, guiones y paréntesis |
| 6 | Los rangos de precio se solapaban en el límite (un precio de $100.000 entraba en dos rangos) | Resultados inconsistentes si el cliente usa precios redondos | Mínimo excluido (salvo 0) y máximo incluido |
| 7 | Al cambiar la cantidad o eliminar en el carrito con teclado, el foco se perdía | El usuario de teclado quedaba al inicio del panel | El foco se conserva en el mismo botón o pasa al siguiente elemento lógico. Lo mismo al quitar favoritos o chips de filtro |
| 8 | El mensaje «Debes aceptar…» seguía visible después de marcar la casilla | Mensaje de error contradictorio | Se borra al marcar la casilla; el departamento también limpia su error al elegirlo |
| 9 | Arrastrar para seleccionar texto dentro de un panel y soltar fuera lo cerraba | Cierre accidental | Solo cierra un clic que empieza y termina en el fondo |
| 10 | Cada tarjeta tenía dos botones con la misma función (imagen y nombre) | Doble parada del tabulador por producto | La imagen sigue siendo clicable, pero sale del orden de tabulación |
| 11 | Al abrir el detalle el foco iba al botón cerrar | El lector de pantalla no anunciaba el producto | El foco va al nombre del producto |

## Mejoras de experiencia de compra

- **Guía «Cómo comprar»:** 3 pasos bajo el título del catálogo.
- **Paso 3 del checkout («Revisa y paga»):** muestra los datos y la entrega escritos, con botones **Editar** que vuelven al paso correspondiente sin perder nada.
- **Carrito:**
  - Cada línea muestra la muestra de color, la talla, el precio anterior tachado y el ahorro.
  - El envío dice «Envío estándar» con su valor real o «Gratis».
  - Con 1 unidad, el botón «−» se convierte en papelera y lo anuncia.
- **Resumen del checkout:** agrega la fila «Ahorras (ya incluido)».
- **Detalle en móvil:** cantidad, «Añadir al carrito» y favorito quedan fijos abajo, siempre a la vista.
- **Enlace directo a cada producto** (`index.html#p/BRV-003`): se puede compartir por WhatsApp; se limpia al cerrar.
- **Varias pestañas:** el carrito y los favoritos se sincronizan entre pestañas abiertas.

## Personalización centralizada (`js/data.js`)

Antes había textos y valores repetidos en el HTML y en `main.js`. Ahora salen de `data.js`:

- Logo, como texto o como imagen (`marca.logo`).
- Datos legales del vendedor (`marca.legal`).
- Beneficios y cinta animada.
- Prendas del hero y de «Nosotros».
- Orden de tallas.
- Días de cambio (`diasCambio`).
- Regla de envío gratis.
- Las cifras del hero se calculan solas.

Los textos con `{envioGratis}` y `{diasCambio}` se rellenan con la configuración. Las páginas de privacidad y condiciones leen `data.js` con `js/legal.js`, así que nombre, NIT, correo, costos de envío, umbral y plazo de cambios se cambian en un solo lugar.

## Revisión técnica

- **SEO y metadatos:**
  - Imagen para redes propia (`assets/og-brava.png`, captura del hero, sin fotos de terceros).
  - Etiquetas `og:locale` y `twitter:card`.
  - `color-scheme`.
  - Descripciones en las páginas legales.
  - Comentario con instrucciones para `canonical`.
  - Se mantiene `noindex` porque es una demostración.
- **Netlify:**
  - `netlify.toml` con encabezados de seguridad: CSP sin scripts externos, `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
  - Caché de 1 hora para CSS y JS.
  - `404.html` propio con rutas absolutas.
- **Accesibilidad:**
  - Foco gestionado en paneles y listas.
  - Títulos de paneles enfocables.
  - Errores con `aria-invalid`.
  - Sin `alert()`.
- **Sin cambios por ser correctos:**
  - Etiquetas semánticas (`header`, `nav`, `main`, `footer`, `dialog`, `fieldset`/`legend`).
  - Contraste.
  - Movimiento reducido.
  - Peso: unos 150 KB de código; 0 fotos; la imagen para redes pesa 149 KB y solo la descargan las redes sociales.
- **Código:** la duplicación de tallas, beneficios y logo pasó a datos. No se reescribieron módulos que funcionaban.

## Transparencia

Siguen intactos todos los avisos:

- Franja: «Tienda de demostración».
- Checkout: no se cobra, no se crea pedido, no se piden datos de tarjeta.
- Confirmación: «No se realizó ningún pago ni se creó un pedido real».
- Newsletter: «tu correo NO se registró».
- Aviso en el pie.

Lo que necesita servicios externos está en `LIMITACIONES.md`.

## Adición posterior: panel del vendedor (2 de diciembre de 2026)

Después de la auditoría se agregó el panel del vendedor (`admin.html`), la capa de datos `js/fuente.js` (demostración o Supabase) y `supabase.sql`. La identidad visual no cambió. Detalle en `README.md`, `GUIA-SUPABASE.md` e `INFORME-QA.md`.
