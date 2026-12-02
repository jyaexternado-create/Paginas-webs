/* =====================================================================
   ECOM-002 · Páginas de información y confianza (CONTENIDO DE EJEMPLO)
   Estos textos son modelos. Antes de usarlos con un cliente real deben
   revisarse y adaptarse jurídica y comercialmente.
   Marcadores que se reemplazan solos: {marca} {razonSocial} {nit} {ciudad}
   {correo} {telefono} {direccion} {horario} {diasCambio} {envioGratis}
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

KUBIK.contenido = {
  nosotros: {
    titulo: 'Nosotros',
    resumen: 'Quiénes somos y cómo elegimos lo que vendemos.',
    bloques: [
      { h: 'Una tienda para decidir con información', p: ['{marca} es una tienda en línea de tecnología con sede en {ciudad}. Creemos que comprar un equipo no debería depender de adivinar: por eso cada producto tiene su ficha técnica completa y un comparador para verlos lado a lado.'] },
      { h: 'Qué puedes esperar', p: ['Fichas técnicas revisadas, precios con IVA incluido y asesoría por WhatsApp antes y después de comprar.', 'Esta sección es un ejemplo: reemplace la historia, el equipo y los datos por los del comercio real. No publique cifras, premios ni alianzas que no pueda respaldar.'] }
    ]
  },
  contacto: {
    titulo: 'Contacto',
    resumen: 'Escríbenos o visítanos. Te respondemos en horario de atención.',
    bloques: [
      { h: 'Canales de atención', p: ['Correo: {correo}', 'WhatsApp y teléfono: {telefono}', 'Dirección: {direccion}', 'Horario: {horario}'] }
    ],
    formulario: true
  },
  preguntas: {
    titulo: 'Preguntas frecuentes',
    resumen: 'Respuestas rápidas sobre compras, envíos, cambios y garantías.',
    faq: [
      ['¿Esta tienda vende productos reales?', 'No. Es una demostración de JSA Ztudio: los productos, marcas, precios y existencias son ficticios. No se cobra dinero ni se crean pedidos reales.'],
      ['¿Cómo funciona el comparador?', 'Agrega hasta 4 productos con el botón «Comparar». La tabla muestra sus especificaciones lado a lado, marca las que comparten y resalta el mejor valor en las características medibles.'],
      ['¿Cuánto cuesta el envío?', 'En el ejemplo, el envío estándar cuesta $15.000 y es gratis desde {envioGratis}. El envío express y la recogida en tienda tienen su propio costo. Revise los valores con la transportadora real.'],
      ['¿Puedo cambiar un producto?', 'El modelo de política ofrece cambios durante {diasCambio} días si el producto está en perfecto estado y con su empaque. Consulte la política de cambios y devoluciones.'],
      ['¿Qué garantía tienen los productos?', 'Todo producto nuevo tiene la garantía legal que exige la Ley 1480 de 2011. El tiempo y las condiciones específicas deben confirmarse con cada fabricante o proveedor.'],
      ['¿Qué medios de pago aceptan?', 'En la demostración no hay pagos. Una tienda real debe conectar una pasarela autorizada (por ejemplo Wompi, ePayco o Mercado Pago). Nunca pida datos de tarjeta en la propia página.']
    ]
  },
  privacidad: {
    titulo: 'Política de privacidad y tratamiento de datos',
    resumen: 'Cómo se tratan los datos personales (modelo basado en la Ley 1581 de 2012).',
    legal: true,
    bloques: [
      { h: '1. Responsable', p: ['{razonSocial}, NIT {nit}, domiciliada en {ciudad}. Correo: {correo}.'] },
      { h: '2. Qué datos trata esta demostración', p: ['Ninguno en un servidor. El carrito, los favoritos, la comparación y los pedidos de demostración se guardan solo en el almacenamiento local de tu navegador (localStorage) y no se envían a ninguna parte. Puedes borrarlos desde «Mi perfil» o borrando los datos del sitio.', 'El formulario de contacto y el boletín de la demostración validan los datos pero no los envían ni los guardan.'] },
      { h: '3. En una tienda real', p: ['Se tratarían nombre, documento (si la factura lo exige), correo, teléfono y dirección, con la finalidad de gestionar pedidos, envíos, garantías y facturación, y solo con autorización previa, expresa e informada.', 'El titular puede conocer, actualizar, rectificar y suprimir sus datos y revocar la autorización escribiendo a {correo}. Debe indicarse el procedimiento y los plazos de respuesta según la Ley 1581 de 2012 y el Decreto 1377 de 2013.'] },
      { h: '4. Encargados', p: ['Si se usan proveedores (hosting, base de datos, pasarela, transportadora, correo), deben listarse con su finalidad y, si aplica, la transferencia internacional de datos.'] }
    ]
  },
  terminos: {
    titulo: 'Términos y condiciones',
    resumen: 'Reglas de uso del sitio y de compra (modelo).',
    legal: true,
    bloques: [
      { h: '1. Naturaleza del sitio', p: ['Este sitio es una demostración. No vende productos, no cobra dinero y no crea pedidos. Los precios, existencias, plazos y promociones son ficticios.'] },
      { h: '2. Precios y disponibilidad (tienda real)', p: ['Los precios se expresan en pesos colombianos e incluyen IVA. La disponibilidad se confirma al procesar el pedido. Las promociones indican su vigencia y condiciones.'] },
      { h: '3. Derecho de retracto', p: ['En ventas a distancia, el consumidor puede retractarse dentro de los 5 días hábiles siguientes a la entrega, en los términos del artículo 47 de la Ley 1480 de 2011, con las excepciones que la ley prevé.'] },
      { h: '4. Reversión del pago', p: ['Cuando el pago se haga por medios electrónicos, aplican los supuestos de reversión del artículo 51 de la Ley 1480 de 2011.'] },
      { h: '5. Revisión obligatoria', p: ['Este texto es un modelo y no constituye asesoría jurídica. Debe adaptarlo un abogado a la operación real del comercio.'] }
    ]
  },
  envios: {
    titulo: 'Política de envíos',
    resumen: 'Métodos, costos y tiempos de entrega (valores de ejemplo).',
    legal: true,
    metodos: true,
    bloques: [
      { h: 'Cobertura', p: ['Envíos a todo el territorio nacional a través de transportadoras aliadas. Los tiempos son estimados y empiezan a contar desde la confirmación del pago.'] },
      { h: 'Envío gratis', p: ['El envío estándar es gratis en compras desde {envioGratis} (después de descuentos). El envío express siempre tiene costo.'] },
      { h: 'Recepción', p: ['Al recibir, revisa que el empaque esté sellado. Si llega abierto o dañado, déjalo anotado en la guía y escríbenos a {correo} el mismo día.'] }
    ]
  },
  cambios: {
    titulo: 'Cambios y devoluciones',
    resumen: 'Cuándo y cómo cambiar o devolver un producto (modelo).',
    legal: true,
    bloques: [
      { h: 'Cambios', p: ['Tienes {diasCambio} días calendario desde la entrega para solicitar un cambio por otra referencia, siempre que el producto esté sin uso, completo y en su empaque original.'] },
      { h: 'Retracto', p: ['Además, puedes ejercer el derecho de retracto dentro de los 5 días hábiles siguientes a la entrega (Ley 1480 de 2011, art. 47). El dinero se devuelve dentro de los 30 días calendario siguientes.'] },
      { h: 'Cómo solicitarlo', p: ['Escribe a {correo} con el número de pedido y el motivo. Te indicaremos cómo enviar el producto.'] }
    ]
  },
  garantias: {
    titulo: 'Garantías',
    resumen: 'La garantía legal de los productos y cómo hacerla efectiva (modelo).',
    legal: true,
    bloques: [
      { h: 'Garantía legal', p: ['Todos los productos nuevos tienen garantía legal de calidad, idoneidad y seguridad (Ley 1480 de 2011). El término es el que indique el productor o proveedor; si no lo indica, aplica el que defina la norma vigente.'] },
      { h: 'Cómo solicitarla', p: ['Escribe a {correo} con el número de pedido, la descripción de la falla y fotos o video. El producto se revisa en el servicio técnico autorizado. La reparación, el cambio o la devolución del dinero se definen según la ley.'] },
      { h: 'Qué no cubre', p: ['Daños por mal uso, humedad, golpes, manipulación por terceros no autorizados o desgaste normal de baterías y accesorios, según lo indique el manual del fabricante.'] },
      { h: 'Importante', p: ['No anuncie garantías extendidas ni «garantía oficial de fábrica» si no están respaldadas por escrito por el fabricante o el importador.'] }
    ]
  }
};
