# Páginas web

## El Memorialista (`generador-documentos/`)

Generador gratuito de documentos jurídicos para Colombia. El usuario llena un formulario y el documento se redacta en vivo:

- **Derecho de petición** (art. 23 C.P., Ley 1755 de 2015), con plazos de 10, 15 o 30 días hábiles y opción para empresas privadas.
- **Acción de tutela** (art. 86 C.P., Decreto 2591 de 1991), con juramento del art. 37 y procedencia.
- **Reclamación de garantía** (Ley 1480 de 2011, arts. 7, 10, 11 y 58).

Funciones: copiar texto, descargar en Word (.doc) e imprimir o guardar como PDF. Los datos se guardan solo en el navegador del usuario.

Es una sola página HTML sin dependencias: basta con abrir `generador-documentos/index.html` o publicarla con GitHub Pages.

> Aviso: es una herramienta de redacción con modelos generales; no reemplaza la asesoría de un abogado.

## Tienda con pedidos (`tienda/`)

Plantilla de tienda en línea para ofrecer a clientes de la agencia: catálogo, carrito, orden de compra (nombre, celular, dirección y método de pago) y panel del vendedor con usuario y contraseña, donde los pedidos aparecen al instante y se les cambia el estado (nuevo, en producción, enviado, entregado). No cobra en línea: según el método de pago muestra las instrucciones y manda el pedido al WhatsApp del vendedor.

- Se personaliza por cliente cambiando solo `tienda/config.js`.
- Sin claves funciona en modo demostración (ideal para mostrarla). Con Supabase (gratis) guarda los pedidos de verdad.
- Guía paso a paso: [`tienda/GUIA.md`](tienda/GUIA.md).
