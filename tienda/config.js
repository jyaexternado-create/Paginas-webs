/* =====================================================================
   CONFIGURACIÓN DE LA TIENDA
   Este es el ÚNICO archivo que hay que cambiar para cada cliente.
   Cambia los textos entre comillas y guarda.
   ===================================================================== */
window.TIENDA = {
  // Datos del negocio
  negocio: "Horno Dulce",
  eslogan: "Repostería artesanal hecha por encargo",
  logo: "",                       // Ej: "img/logo.png". Vacío = muestra la inicial del negocio
  ciudad: "Bogotá",

  // Colores de la marca (códigos de color, búscalos en "color picker" en Google)
  colorPrimario: "#18181B",       // encabezado, botones oscuros
  colorAcento: "#D97706",         // botón "Comprar", precios

  // WhatsApp del vendedor: 57 + número, sin espacios ni signos.
  // >>> EJEMPLO FALSO, CÁMBIALO <<<
  whatsapp: "573000000000",

  textoEnvio: "El valor del domicilio se confirma por WhatsApp según tu barrio.",
  tiempoEntrega: "Los pedidos se entregan de 1 a 3 días después de confirmar el pago.",

  // Base de datos (Supabase > Project Settings > API).
  // Si se dejan vacías, la tienda funciona en MODO DEMOSTRACIÓN:
  // los pedidos se guardan solo en el navegador (sirve para mostrársela a un cliente).
  supabaseUrl: "",
  supabaseAnonKey: "",

  // Métodos de pago. La página NO cobra: al terminar el pedido muestra estas
  // instrucciones y un botón para escribirle al vendedor por WhatsApp.
  //   enlace (opcional): si el método usa un link de pago propio, ponlo aquí.
  metodosPago: [
    {
      id: "nequi",
      nombre: "Nequi o Daviplata",
      descripcion: "Transfiere desde tu celular",
      instrucciones: "Envía el total al Nequi 300 000 0000 (EJEMPLO) a nombre de Horno Dulce y mándanos el comprobante por WhatsApp. Empezamos a preparar tu pedido apenas lo recibamos."
    },
    {
      id: "transferencia",
      nombre: "Transferencia bancaria",
      descripcion: "Bancolombia, Davivienda u otro banco",
      instrucciones: "Cuenta de ahorros Bancolombia 000-000000-00 (EJEMPLO) a nombre de Horno Dulce. Envíanos el comprobante por WhatsApp."
    },
    {
      id: "pse",
      nombre: "PSE o tarjeta (link de pago)",
      descripcion: "Te enviamos un link seguro",
      instrucciones: "Escríbenos por WhatsApp y te enviamos el link de pago. Cuando se confirme, empezamos tu pedido.",
      enlace: ""
    },
    {
      id: "contraentrega",
      nombre: "Contraentrega",
      descripcion: "Pagas en efectivo al recibir",
      instrucciones: "Pagas en efectivo cuando recibas el pedido. Te escribiremos por WhatsApp para confirmar la dirección y la hora."
    }
  ]
};
