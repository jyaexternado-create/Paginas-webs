# Guía · Conectar el panel del vendedor a Supabase

El panel (`admin.html`, o `/admin` en Netlify) funciona de dos maneras:

| Modo | Cuándo | Dónde quedan los datos |
|---|---|---|
| **Demostración** | `config.supabase` vacío en `js/data.js` (así viene) | Solo en el navegador de quien lo usa. Sirve para mostrar la plantilla. No es seguro ni compartido |
| **Conectado** | `config.supabase` con la URL y la clave pública del proyecto | En Supabase. Los pedidos de los clientes llegan al panel desde cualquier computador |

En ningún modo se cobra dinero. El pedido queda registrado y el vendedor coordina el pago (contra entrega, transferencia o un enlace de pago) por WhatsApp o correo.

## 1. Crear el proyecto (≈10 minutos)

1. Entre a **supabase.com**, cree una cuenta y un proyecto nuevo (región: *East US* o *São Paulo*). Guarde la contraseña de la base en un lugar seguro.
2. Abra `supabase.sql` (viene en esta carpeta). Busque la sección **7. CORREO DEL VENDEDOR** y cambie `correo-del-vendedor@ejemplo.com` por el correo real del vendedor. Si son varios, agregue una línea por correo.
3. En Supabase: **SQL Editor → New query**, pegue todo el archivo y pulse **Run**. Crea las tablas, los permisos, la función de pedidos, la carpeta de fotos y carga los 20 productos y los datos de la tienda. Se puede ejecutar otra vez sin duplicar nada.

## 2. Crear la cuenta del vendedor

1. **Authentication → Users → Add user → Create new user**.
2. Escriba el mismo correo de la sección 7 y una contraseña larga. Marque **Auto Confirm User**.
3. **Authentication → Sign In / Providers**: desactive **Allow new users to sign up**. Así nadie más puede crearse una cuenta.

## 3. Conectar la página

1. **Project Settings → API**: copie la **Project URL** y la clave **anon public**.
2. En `js/data.js`, dentro de `config`:

```js
supabase: { url: 'https://xxxx.supabase.co', anonKey: 'eyJ...' },
```

3. Publique de nuevo en Netlify. El panel mostrará el rótulo **Conectado** y desaparecerá la clave de demostración.

> **Nunca** ponga en la página la clave `service_role` ni la contraseña de la base. La clave `anon` sí es pública por diseño: lo que protege los datos son los permisos de la sección 5 del SQL.

## Cómo queda protegido el acceso

- **Permisos por filas (RLS):** cualquier visitante puede *leer* productos visibles y los datos de la tienda. Nadie puede leer pedidos, salvo un vendedor.
- **Tabla `vendedores`:** solo los correos de esa tabla, con sesión iniciada, pueden ver pedidos, editar productos, cambiar datos de la tienda y subir fotos. Una cuenta que no esté ahí no entra al panel.
- **Pedidos a prueba de trampas:** los clientes no escriben directo en la tabla. La función `crear_pedido` vuelve a calcular precios y envío en el servidor (aunque alguien altere el carrito), revisa color, talla, existencias y datos, descuenta unidades y limita a 30 pedidos por minuto para frenar spam.
- **Cancelar devuelve existencias** automáticamente.
- **La clave de demostración no es seguridad:** solo existe en modo demostración y está escrita en `data.js`. Por eso ese modo no guarda nada en internet.
- **Recomendado:** contraseña larga y única, no compartir la cuenta (cree un usuario por persona y agregue su correo a `vendedores`), y quitar de `vendedores` a quien ya no trabaje en la tienda.

## Uso diario del panel

- **Pedidos:** se actualizan solos cada minuto. Cambie el estado (nuevo → en preparación → enviado → entregado, o cancelado), marque *Pagado*, deje notas internas, escriba al cliente por WhatsApp, imprima el pedido o descargue todos en Excel (CSV).
- **Productos:** crear, editar, precios, precio anterior, existencias (0 = agotado; 1 a 3 = «pocas unidades»), tallas, colores, foto propia (se sube a Supabase), y ocultar o mostrar.
- **Datos de la tienda:** nombre, eslogan, logo, franja, portada, contacto, datos legales, envío gratis, días de cambio, costos de envío y textos de pago.

## Límites que conviene saber

- **Plan gratuito:** Supabase pausa el proyecto tras ~1 semana sin visitas. Se reactiva desde el panel de Supabase. Para una tienda activa, considere el plan pago.
- **Existencias por producto,** no por talla o color.
- **Colores, categorías y colecciones nuevas** se agregan en `data.js` (el panel usa los existentes).
- **No hay correos automáticos** al cliente ni al vendedor. El vendedor revisa el panel. (Se puede añadir con un servicio como Resend.)
- **Si Supabase no responde,** la tienda muestra el catálogo de `data.js` con un aviso, y no se pueden registrar pedidos hasta que vuelva.

## Si cambia `data.js` antes de conectar

Para que el SQL lleve los productos y datos actualizados, ejecute desde esta carpeta:

```
node herramientas/generar-sql.js
```

Regenera `supabase.sql` a partir de `herramientas/supabase-esquema.sql` y `js/data.js`. Después de conectar, los cambios se hacen en el panel, no en `data.js`.
