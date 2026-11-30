# Tienda con pedidos: guía paso a paso

Una tienda en línea para negocios pequeños. El comprador ve el catálogo, arma su pedido, llena la orden de compra (nombre, celular, dirección y método de pago) y la envía. El vendedor la ve al instante en su panel y le cambia el estado: **Nuevo → En producción → Enviado → Entregado**.

La página **no cobra**. Según el método que elige el comprador (Nequi, transferencia, link de pago o contraentrega), le muestra las instrucciones de pago y un botón para mandarle el pedido al vendedor por WhatsApp.

## Archivos

| Archivo | Para qué sirve | ¿Se cambia? |
|---|---|---|
| `config.js` | Nombre del negocio, colores, logo, WhatsApp, métodos de pago y claves de la base de datos | **Sí, para cada cliente** |
| `index.html` | La tienda que ve el comprador | No |
| `panel.html` | El panel del vendedor (con usuario y contraseña) | No |
| `datos.js`, `estilos.css` | Funcionamiento y diseño | No |
| `supabase.sql` | Crea la base de datos | Solo el correo del vendedor |

---

## Paso 1. Verla funcionando (modo demostración, 2 minutos)

Si `supabaseUrl` y `supabaseAnonKey` están vacías en `config.js`, la tienda funciona sola en **modo demostración**: los productos son de ejemplo y los pedidos se guardan solo en ese navegador. Sirve para enseñársela a un cliente.

1. Entra a <https://app.netlify.com/drop> y arrastra la carpeta `tienda`. Te da un enlace.
2. Abre el enlace (la tienda) y, en otra pestaña, el mismo enlace terminado en `/panel.html`.
3. Entra al panel con **demo@tienda.com** y **demo1234**.
4. Haz un pedido en la tienda: aparece en el panel al instante.

> En modo demostración cada persona ve sus propios pedidos de prueba. Para que los pedidos de los compradores le lleguen de verdad al vendedor hay que hacer el paso 2.

## Paso 2. Crear la base de datos (Supabase, gratis, 15 minutos)

Se hace **una vez por cada cliente**, idealmente con una cuenta o correo del negocio.

1. Crea una cuenta en <https://supabase.com> y presiona **New project**.
   - Nombre: el del negocio. Región: **South America (São Paulo)**.
   - Guarda la contraseña de la base de datos en un lugar seguro.
2. Abre `supabase.sql` y cambia `correo-del-vendedor@ejemplo.com` (sección 6) por el correo real del vendedor.
3. En Supabase ve a **SQL Editor → New query**, pega todo el contenido de `supabase.sql` y presiona **Run**. Debe decir *Success*.
4. Crea el usuario del vendedor: **Authentication → Users → Add user → Create new user**. Usa el **mismo correo** del punto 2, una contraseña segura y marca **Auto Confirm User**.
5. Cierra el registro público: **Authentication → Sign In / Providers** y desactiva **Allow new users to sign up**. (Aunque alguien se registre, no podría ver pedidos porque su correo no está en la lista de vendedores, pero es mejor cerrarlo.)
6. Copia las claves: **Project Settings → API** (o **API Keys**):
   - **Project URL** → va en `supabaseUrl`
   - **anon public** (o **Publishable key**) → va en `supabaseAnonKey`

   Esa clave es pública: está bien que vaya en la página. **Nunca** pongas la clave `service_role` (o *Secret key*).

## Paso 3. Personalizar `config.js`

Ábrelo con el Bloc de notas o VS Code y cambia:

- `negocio`, `eslogan`, `ciudad`
- `logo`: crea una carpeta `img` dentro de `tienda`, pon el logo y escribe `"img/logo.png"`
- `colorPrimario` y `colorAcento`: los colores de la marca
- `whatsapp`: `57` + el celular, sin espacios (ej. `573101234567`)
- `metodosPago`: las instrucciones reales (número de Nequi, cuenta bancaria, etc.). Si el negocio tiene un link de pago (Bold, Wompi, Mercado Pago), ponlo en `enlace` y aparecerá un botón **Ir a pagar**.
- `supabaseUrl` y `supabaseAnonKey`: las del paso 2

## Paso 4. Publicar

1. Arrastra otra vez la carpeta `tienda` a <https://app.netlify.com/drop> (o, si ya tienes el sitio, en Netlify ve a **Deploys** y arrastra la carpeta ahí para actualizarlo).
2. La tienda queda en `https://el-sitio.netlify.app` y el panel en `https://el-sitio.netlify.app/panel.html`.
3. Entra al panel con el correo y la contraseña del paso 2 y cambia los productos de ejemplo por los reales (botón **+ Nuevo producto**; las fotos se suben desde el celular o el computador).

## Uso diario del vendedor

- Dejar el panel abierto y presionar **🔔 Activar sonido**: suena cada vez que entra un pedido.
- Cambiar el estado de cada pedido y marcar **Pagado** cuando llegue el comprobante.
- **WhatsApp al cliente** abre un mensaje ya escrito según el estado del pedido.
- **Imprimir** saca la orden para la cocina o el taller.
- **Agregar productos con foto, sin código:** pestaña **Productos → + Nuevo producto**. Se escribe nombre, precio y categoría, y en **Foto** se sube la imagen desde el celular o el computador. Con **Editar** se cambia precio, foto o descripción cuando se quiera.
- **Disponibilidad:**
  - **Agotado** / **Hay de nuevo**: el producto se sigue viendo en la tienda pero no se puede comprar.
  - **Unidades disponibles** (en Editar): si se llena, cada pedido descuenta lo vendido y en 0 sale como agotado solo. La tienda avisa "¡Quedan 3!" cuando quedan 5 o menos. Si un pedido se cancela, las unidades vuelven. Vacío = sin límite (para lo que se hace por encargo).
  - **Ocultar**: el producto deja de verse del todo.

## Cosas para tener en cuenta

- **Plan gratis de Supabase:** si el proyecto pasa 7 días sin uso, Supabase lo pausa. Se reactiva entrando a supabase.com y presionando *Restore*. Para un cliente con ventas diarias no pasa; si pasa seguido, el plan Pro cuesta USD 25 al mes.
- **Precios seguros:** el total lo calcula la base de datos con los precios guardados, así que nadie puede cambiar el precio desde su navegador.
- **Privacidad:** los compradores no pueden ver pedidos de otros; solo el vendedor autorizado.
- **Datos personales (Ley 1581 de 2012):** la tienda recoge nombre, celular y dirección. El negocio debe tener su política de tratamiento de datos publicada y enlazada (se puede adaptar la de JSA Ztudio).
