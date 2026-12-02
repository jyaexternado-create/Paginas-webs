# Panel administrativo (demostración) · ECOM-002 KUBIK Tech

## Lo primero: qué es y qué no es

- Es un **panel de demostración** para mostrarle a un cliente cómo gestionaría su tienda.
- **No tiene usuario ni contraseña porque no protege nada.** Cualquiera que abra `admin.html` ve lo mismo. Poner un login falso en el navegador aparentaría una seguridad que no existe, por eso no se hizo.
- Todo cambio se guarda **solo en el navegador donde se hizo** (localStorage). No se sincroniza con otros dispositivos ni con otras personas, y no llega a ningún servidor.
- Los "pedidos" son compras de demostración hechas en esta misma tienda y en este mismo navegador, más 5 ejemplos marcados con la etiqueta **Ejemplo**.

Para un panel real con acceso protegido, ver `DOCUMENTACION-INTEGRACIONES.md`.

## Cómo entrar

Abra `admin.html` (en Netlify también `/admin`). Lea el aviso y pulse **Entrar a la demostración**. El enlace "Panel demo" también está en el pie de la tienda.

## Secciones

Las secciones se cambian con el menú lateral (en celular, arriba). Con teclado: flechas arriba/abajo.

### Resumen
Indicadores calculados con los datos de este navegador: productos publicados, alertas de inventario (pocas unidades y agotados), pedidos demo y ventas simuladas (sin cancelados). Gráficas de productos por categoría y pedidos por estado, lista de inventario por revisar y últimos pedidos.

### Productos
- **Buscar y filtrar** por nombre, marca o referencia, categoría y estado (publicado / oculto).
- **Precio y existencias en la tabla:** escriba el valor y salga del campo; se guarda solo.
- **Ocultar / Mostrar:** el producto sale de la tienda sin borrarse.
- **Editar:** abre el editor con vista previa del dibujo.
- **Nuevo producto:** mismo editor, vacío.

En el editor:

| Sección | Notas |
|---|---|
| Datos básicos | Nombre, marca, referencia (no se puede cambiar después, para no romper enlaces ni carritos), categoría |
| Precio y existencias | Precio en pesos con IVA; "precio anterior" solo si es oferta (debe ser mayor); existencias (3 o menos = "Últimas unidades", 0 = "Agotado"); fecha de lanzamiento (ordena "Novedades") |
| Descripción | Descripción (mínimo 10 caracteres) y características, una por línea; etiquetas (nuevo, oferta, más vendido, destacado) |
| Especificaciones técnicas | Aparecen solo las de la categoría elegida. **Deje vacío lo que no aplica**: no se mostrará ni se comparará |
| Opciones de compra | Una línea por opción: `Almacenamiento: 256 GB \| 512 GB +350000`. Colores: `Color: Grafito #2B2E3B \| Violeta #6A4BF0`. El número tras `+` se suma al precio |
| Imagen | Tipo, estilo y color del dibujo, o ruta de una foto real (`assets/productos/...`) |
| Publicación | Visible en la tienda y relevancia (ordena "Relevancia") |

**Eliminar producto** pide pulsar dos veces. Si estaba en el carrito, favoritos o comparación de este navegador, se quita de ellos la próxima vez que se abra la tienda (lo mismo pasa con un producto oculto).

### Categorías
Cambie nombre, nombre corto del menú, color de fondo y descripción (se guarda al salir de cada campo). Puede **ocultar** (oculta también sus productos), **subir/bajar** el orden y **eliminar** una categoría solo si no tiene productos. Al crear una categoría nueva se elige una categoría base de la que copia la lista de especificaciones.

### Pedidos demo
Buscar por número, nombre o correo; filtrar por estado; abrir el detalle (comprador, entrega, productos y totales) y cambiar el estado: Nuevo → En preparación → Enviado → Entregado, o Cancelado. En una tienda real, cada cambio avisaría al cliente; aquí no se envía nada.

- **Exportar CSV:** descarga los pedidos filtrados (separador `;`, abre en Excel con tildes correctas).
- **Quitar ejemplos:** borra los 5 pedidos de ejemplo.
- **Borrar compras de prueba:** borra las compras demo de este navegador.

### Configuración
Marca, contacto y datos legales, portada y franja superior, envíos y cambios, y cupones de demostración. Pulse **Guardar configuración**; los campos con error se marcan en rojo. **Restaurar todos los datos originales** deshace los cambios de productos, categorías y configuración (no borra los pedidos demo).

## Preguntas frecuentes

**Cambié un precio y en el celular no se ve.** Normal: el cambio vive solo en el navegador donde se hizo.

**¿Cómo paso los cambios a la plantilla?** Copie los datos a `js/productos.js` / `js/config.js` (ver `DOCUMENTACION-PERSONALIZACION.md`). La forma correcta en producción es un backend.

**¿Puedo dejar el panel así para un cliente real?** No. Sin backend con inicio de sesión y permisos, cualquier persona podría ver el panel, y los cambios no llegarían a los compradores.
