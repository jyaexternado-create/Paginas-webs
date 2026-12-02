# Integraciones · ECOM-002 KUBIK Tech

## Estado actual (léalo primero)

| Integración | Estado |
|---|---|
| Base de datos / backend | **No conectada.** La tienda y el panel usan solo localStorage del navegador |
| Inicio de sesión del panel | **No existe** (intencional: el panel es demostrativo y lo dice en pantalla) |
| Pagos | **No conectados.** El checkout no pide tarjeta ni cobra |
| Correos / WhatsApp de confirmación | **No conectados.** No se envía nada |
| Formulario de contacto y boletín | **Demostrativos.** Validan y muestran un mensaje, pero no envían datos |
| SQL de ejemplo | Escrito y probado **solo en PostgreSQL local con autenticación simulada** (ver `INFORME-QA.md`). No probado en un proyecto Supabase real |

Nada de lo anterior debe presentarse a un cliente como funcionando hasta que se configure y se pruebe de verdad.

## Ruta recomendada para volverla tienda real

### 1. Base de datos y panel protegido (Supabase)

1. Cree un proyecto en Supabase (región más cercana, por ejemplo São Paulo).
2. En *SQL Editor* ejecute `supabase/esquema-ejemplo.sql` (**no** ejecute `simulacion-auth-local.sql` ni `pruebas-rls-local.sql`: son solo para Postgres local).
3. En *Authentication* cree el usuario del comerciante (correo + contraseña o enlace mágico) y desactive el registro público.
4. Agregue ese usuario como administrador:
   ```sql
   insert into public.administradores (user_id, correo) values ('<uuid del usuario>', 'correo@cliente.co');
   ```
5. Cargue categorías y productos (desde `js/config.js` y `js/productos.js`, por ejemplo con un script o el importador CSV de Supabase).
6. **Repita las 12 pruebas** de `pruebas-rls-local.sql` con usuarios reales (anónimo, autenticado sin permisos y admin) antes de abrir la tienda.

Qué hace el esquema:

- `categorias` y `productos`: el público lee solo lo visible; solo administradores escriben.
- `pedidos` y `pedido_items`: el público **no** puede leer ni insertar directo. Solo puede llamar a `crear_pedido(...)`, que valida correo, celular colombiano, autorización de datos, cantidades (1 a 10), existencias, visibilidad del producto y de su categoría; **recalcula precio y envío en el servidor** y descuenta inventario en la misma transacción.
- Administradores leen pedidos y cambian su estado (solo a estados válidos).

Límites del ejemplo que debe resolver quien lo implemente: no suma recargos de variantes ("extra"), no aplica cupones en el servidor, el envío está fijo en la función (copiar de `config.js` si cambia), y un admin puede editar cualquier columna del pedido (si se quiere, restrinja a `estado` con un trigger).

### 2. Conectar el código

- Variables en `.env.example`. **Públicas** (pueden ir al navegador solo si RLS está activo): `SUPABASE_URL`, `SUPABASE_ANON_KEY`. **Privadas** (nunca en `js/`, el repositorio ni el ZIP): `SUPABASE_SERVICE_ROLE_KEY`, llaves de pasarela, secretos de webhooks, credenciales SMTP.
- En Netlify: *Site configuration → Environment variables*. Las privadas solo las leen funciones del servidor (Netlify Functions).
- Puntos del código a cambiar:
  - `js/tienda.js` → `K.datos` (leer catálogo de Supabase en vez de `productos.js`).
  - `js/checkout.js` → `confirmar()` (marcado con `PUNTO DE CONEXIÓN`): llamar `crear_pedido` y luego redirigir a la pasarela.
  - `js/admin.js` → reemplazar la entrada demo por inicio de sesión de Supabase y guardar con la API en vez de localStorage.
- Actualice `netlify.toml`: agregue `https://<proyecto>.supabase.co` (y `wss://`) en `connect-src`, y el CDN de la librería en `script-src` si no la aloja usted.
- Cambie los avisos "DEMOSTRACIÓN" solo después de probar el flujo completo.

### 3. Pagos

Use una pasarela colombiana certificada PCI DSS (por ejemplo Wompi, ePayco, Mercado Pago o PayU; compare comisiones vigentes). Flujo: `crear_pedido` → crear transacción en la pasarela desde una función del servidor → redirigir → **webhook firmado** que marca el pedido como pagado. Nunca confirme un pago desde el navegador y nunca guarde datos de tarjeta.

### 4. Correos y WhatsApp

Envíe confirmaciones desde una función del servidor (por ejemplo Resend, Brevo o SMTP del dominio) cuando el webhook confirme el pago o cuando cambie el estado. WhatsApp Business API requiere cuenta verificada; mientras tanto, un enlace `wa.me` es suficiente.

### 5. Formulario de contacto

Opción simple: Netlify Forms (agregar `data-netlify="true"` y `name` al formulario y quitar la simulación en `js/vistas.js`). Incluya la autorización de tratamiento de datos.

## Cumplimiento (requiere asesoría jurídica)

- **Datos personales:** Ley 1581 de 2012 y Decreto 1377 de 2013: política de tratamiento publicada, autorización previa y expresa, canal para consultas y reclamos. Evalúe si aplica el registro en el RNBD.
- **Consumidor y comercio electrónico:** Ley 1480 de 2011 (información, garantía legal, retracto del art. 47, reversión del pago del art. 51).
- **Facturación electrónica** (DIAN) si el comercio está obligado.
- Los textos de `js/contenido.js` son modelos y deben revisarse con un abogado; no incluyen certificaciones, alianzas ni garantías oficiales.

## Lo que NO se debe hacer

- Poner la `service_role` key o cualquier secreto en archivos del navegador o del repositorio.
- Desactivar RLS "para que funcione".
- Aceptar el precio o el total que envía el navegador.
- Agregar un login hecho solo en JavaScript del navegador y llamarlo "seguro".
- Anunciar pagos, envíos o confirmaciones automáticas que no estén conectados y probados.
