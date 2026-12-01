/* =====================================================================
   COR-001 · DATOS EMPRESARIALES  (único archivo que se edita por cliente)
   JSA Ztudio · Biblioteca de soluciones digitales
   ---------------------------------------------------------------------
   TODO lo que hay en este archivo es FICTICIO y DEMOSTRATIVO:
   la empresa, las personas, los proyectos, las cifras, los testimonios,
   los correos, los teléfonos y las direcciones no existen.
   Los correos usan el dominio reservado ".example", que no puede
   pertenecer a nadie.

   Para adaptar la plantilla a un cliente nuevo:
   1. Cambie los valores de este archivo (no toque main.js ni index.html).
   2. Ponga  config.modoDemostracion = false  al entregar.
   3. Revise el <head> de index.html (title, description y etiquetas
      og:) porque los buscadores y las redes sociales leen ese bloque
      sin ejecutar JavaScript. Vea README.md, sección "Personalizar".
   ===================================================================== */

const SITE_DATA = {

  /* ---------- Ajustes de funcionamiento ---------- */
  config: {
    // true: muestra la franja y las etiquetas "demostrativo". false al entregar.
    modoDemostracion: true,
    // Idioma del documento (atributo lang).
    idioma: 'es-CO',
    // Preguntas frecuentes: true permite tener varias abiertas a la vez.
    faqPermitirVarias: false,
    // Contadores animados en los indicadores (se desactivan solos si el
    // usuario pidió "reducir movimiento" en su sistema).
    contadoresAnimados: true,
    // Envío del formulario de contacto. Opciones:
    //  'demo'      -> valida todo y NO envía nada (dice claramente que es demostración).
    //  'whatsapp'  -> abre WhatsApp con el mensaje ya escrito (no necesita servidor).
    //  'endpoint'  -> envía por POST (JSON) a formulario.endpoint (Formspree, Getform, API propia).
    //  'netlify'   -> usa Netlify Forms (ver README: requiere un atributo en index.html).
    formulario: {
      modo: 'demo',
      endpoint: ''   // ej: 'https://formspree.io/f/XXXXXXXX'
    }
  },

  /* ---------- Identidad ---------- */
  empresa: {
    nombreComercial: 'Cumbrera Soluciones Digitales',
    nombreLegal: 'Cumbrera Soluciones Digitales S.A.S.',
    nit: '900.000.000-0',
    sector: 'Consultoría en tecnología y transformación digital para pymes',
    anioFundacion: 2016,
    // Ruta a un logo (svg/png). Vacío = se muestra el nombre comercial como texto.
    // Vacío = logotipo tipográfico (símbolo + nombre corto). Ruta = imagen propia del cliente.
    logo: '',
    logoAlt: 'Logotipo de Cumbrera Soluciones Digitales',
    nombreCorto: 'Cumbrera',
    descripcionCorta: 'Ayudamos a pequeñas y medianas empresas colombianas a ordenar sus procesos y a usar la tecnología para vender y trabajar mejor.'
  },

  /* ---------- Sección principal (hero) ---------- */
  hero: {
    antetitulo: 'Consultoría digital para pymes · Pereira, Colombia',
    titulo: 'Tecnología que su empresa sí puede usar',
    descripcion: 'Somos una consultora de Pereira que acompaña a pymes de todo el país en su paso a lo digital: procesos, software a la medida, datos y capacitación de equipos.',
    propuestaValor: 'Diagnóstico claro, soluciones del tamaño de su empresa y acompañamiento hasta que su equipo las use solo.',
    botonServicios: 'Conocer los servicios',
    botonContacto: 'Hablar con un consultor',
    imagen: 'assets/images/hero-cumbrera.svg',
    imagenAlt: 'Ilustración: cordillera andina con una línea de crecimiento de datos',
    // Tres pasos que se muestran sobre la imagen principal
    pasos: ['Diagnóstico', 'Implementación', 'Acompañamiento']
  },

  /* ---------- Sobre nosotros ---------- */
  nosotros: {
    presentacion: 'Cumbrera es un equipo de ingenieros, analistas y formadores que entiende cómo funciona una pyme: poco tiempo, presupuesto ajustado y la necesidad de resultados concretos.',
    imagen: 'assets/images/nosotros-topografia.svg',
    imagenAlt: 'Ilustración: mapa topográfico con un punto de llegada marcado',
    // Línea de tiempo (año + hecho)
    hitos: [
      { anio: '2016', texto: 'Nace en Pereira para llevar orden digital a los negocios de la región.' },
      { anio: '2019', texto: 'Abre la línea de software a la medida.' },
      { anio: '2022', texto: 'Suma la línea de analítica de datos.' },
      { anio: 'Hoy', texto: 'Trabajo presencial en el Eje Cafetero y virtual en todo el país.' }
    ],
    historia: [
      'Nacimos en 2016 en Pereira, cuando tres ingenieros decidieron ayudar a los negocios de la región que querían dejar las hojas de cálculo sueltas y los procesos en papel.',
      'En 2019 abrimos la línea de software a la medida y en 2022 la de analítica de datos. Hoy trabajamos de forma presencial en el Eje Cafetero y de forma virtual con empresas de todo el país.'
    ],
    mision: 'Acompañar a las pequeñas y medianas empresas colombianas en la adopción de tecnología útil, comprensible y sostenible, para que crezcan con orden.',
    vision: 'Ser en 2030 la consultora de referencia en transformación digital para pymes del Eje Cafetero, reconocida por resultados medibles y relaciones de largo plazo.',
    valores: [
      { nombre: 'Claridad', descripcion: 'Explicamos sin tecnicismos y por escrito lo que vamos a hacer, cuánto cuesta y cuánto tarda.' },
      { nombre: 'Utilidad', descripcion: 'Solo proponemos lo que su empresa va a usar de verdad.' },
      { nombre: 'Compromiso', descripcion: 'Respondemos por lo que entregamos, también después de la entrega.' },
      { nombre: 'Aprendizaje', descripcion: 'Dejamos capacidad instalada: su equipo aprende a manejar cada solución.' }
    ],
    diferenciadores: [
      'Diagnóstico inicial con un informe escrito antes de cualquier propuesta.',
      'Precios por etapas: usted aprueba y paga cada fase por separado.',
      'Capacitación incluida en todos los proyectos.',
      'Soporte posterior de 60 días sin costo adicional.'
    ]
  },

  /* ---------- Indicadores (DEMOSTRATIVOS) ----------
     valor: número final. prefijo/sufijo: texto antes/después del número. */
  indicadores: [
    { etiqueta: 'Años de experiencia', valor: 10, prefijo: '', sufijo: '' },
    { etiqueta: 'Clientes atendidos', valor: 140, prefijo: '+', sufijo: '' },
    { etiqueta: 'Proyectos realizados', valor: 260, prefijo: '+', sufijo: '' },
    { etiqueta: 'Tasa de satisfacción', valor: 96, prefijo: '', sufijo: ' %' }
  ],

  /* ---------- Servicios ----------
     id: identificador único sin espacios (se usa en el formulario). */
  servicios: [
    {
      id: 'diagnostico',
      icono: 'lupa',   // lupa | codigo | grafico | engranaje | personas | escudo | chat
      nombre: 'Diagnóstico digital',
      descripcion: 'Revisamos cómo trabaja hoy su empresa: procesos, herramientas, datos y equipo.',
      beneficio: 'Sabrá exactamente qué mejorar primero y cuánto le costaría.',
      complemento: 'Duración: 2 a 3 semanas. Entrega: informe escrito y reunión de resultados.'
    },
    {
      id: 'software',
      icono: 'codigo',   // lupa | codigo | grafico | engranaje | personas | escudo | chat
      nombre: 'Software a la medida',
      descripcion: 'Desarrollamos aplicaciones web para inventarios, pedidos, cotizaciones o atención de clientes.',
      beneficio: 'Una herramienta hecha para su forma de trabajar, sin pagar funciones que no usa.',
      complemento: 'Se entrega por fases, con pruebas y capacitación en cada una.'
    },
    {
      id: 'datos',
      icono: 'grafico',   // lupa | codigo | grafico | engranaje | personas | escudo | chat
      nombre: 'Analítica de datos',
      descripcion: 'Organizamos su información y construimos tableros de indicadores para tomar decisiones.',
      beneficio: 'Ventas, costos e inventarios a la vista, actualizados y en un solo lugar.',
      complemento: 'Compatible con hojas de cálculo, sistemas contables y bases de datos comunes.'
    },
    {
      id: 'procesos',
      icono: 'engranaje',   // lupa | codigo | grafico | engranaje | personas | escudo | chat
      nombre: 'Automatización de procesos',
      descripcion: 'Conectamos herramientas y eliminamos tareas repetitivas como reportes, recordatorios o facturación.',
      beneficio: 'Menos errores y más horas de su equipo para tareas que generan valor.',
      complemento: 'Incluye documentación de cada proceso automatizado.'
    },
    {
      id: 'capacitacion',
      icono: 'personas',   // lupa | codigo | grafico | engranaje | personas | escudo | chat
      nombre: 'Capacitación de equipos',
      descripcion: 'Talleres prácticos en herramientas digitales, trabajo colaborativo y seguridad de la información.',
      beneficio: 'Su equipo adopta la tecnología con confianza y sin depender de terceros.',
      complemento: 'Modalidad presencial (Eje Cafetero) o virtual. Grupos de hasta 15 personas.'
    }
  ],

  /* ---------- Portafolio (PROYECTOS DEMOSTRATIVOS) ----------
     categoria: debe coincidir con una de las "categoriasProyectos". */
  categoriasProyectos: ['Software', 'Datos', 'Automatización', 'Capacitación'],
  proyectos: [
    {
      id: 'p1',
      nombre: 'Sistema de pedidos para distribuidora de alimentos',
      categoria: 'Software',
      cliente: 'Distribuidora de alimentos (cliente ficticio)',
      anio: 2025,
      descripcion: 'Aplicación web para que los vendedores registren pedidos desde el celular.',
      detalle: 'Reemplazó el registro en papel. Incluye catálogo con precios por zona, historial por cliente y exportación a la contabilidad.',
      resultados: ['Pedidos registrados el mismo día', 'Menos errores de digitación', '12 vendedores capacitados'],
      imagen: 'assets/images/proyectos/pedidos-distribuidora.svg',
      imagenAlt: 'Ilustración del proyecto'
    },
    {
      id: 'p2',
      nombre: 'Tablero de ventas para cadena de ferreterías',
      categoria: 'Datos',
      cliente: 'Cadena de ferreterías (cliente ficticio)',
      anio: 2025,
      descripcion: 'Tablero de indicadores con ventas, márgenes e inventario por sede.',
      detalle: 'Se unificaron los datos de cuatro sedes en un solo tablero que se actualiza cada noche.',
      resultados: ['Información de 4 sedes en un solo lugar', 'Reporte semanal automático'],
      imagen: 'assets/images/proyectos/tablero-ferreterias.svg',
      imagenAlt: 'Ilustración del proyecto'
    },
    {
      id: 'p3',
      nombre: 'Facturación y recordatorios automáticos',
      categoria: 'Automatización',
      cliente: 'Empresa de servicios de mantenimiento (cliente ficticio)',
      anio: 2024,
      descripcion: 'Automatización del envío de facturas y recordatorios de pago.',
      detalle: 'Las facturas se generan al cerrar cada orden de servicio y los recordatorios salen por correo según la fecha de vencimiento.',
      resultados: ['Facturas enviadas el mismo día del servicio', 'Seguimiento de cartera ordenado'],
      imagen: 'assets/images/proyectos/facturacion-automatica.svg',
      imagenAlt: 'Ilustración del proyecto'
    },
    {
      id: 'p4',
      nombre: 'Programa de habilidades digitales',
      categoria: 'Capacitación',
      cliente: 'Cooperativa del sector agrícola (cliente ficticio)',
      anio: 2024,
      descripcion: 'Ciclo de talleres para personal administrativo.',
      detalle: 'Seis talleres prácticos sobre hojas de cálculo, trabajo en la nube y seguridad básica de la información.',
      resultados: ['30 personas formadas', 'Guías de consulta entregadas'],
      imagen: 'assets/images/proyectos/capacitacion-cooperativa.svg',
      imagenAlt: 'Ilustración del proyecto'
    },
    {
      id: 'p5',
      nombre: 'Portal de citas para clínica veterinaria',
      categoria: 'Software',
      cliente: 'Clínica veterinaria (cliente ficticio)',
      anio: 2023,
      descripcion: 'Portal web para agendar citas y consultar historiales.',
      detalle: 'Los dueños de mascotas agendan en línea y reciben recordatorios. El equipo ve la agenda del día en una sola pantalla.',
      resultados: ['Agenda en línea las 24 horas', 'Recordatorios automáticos de citas'],
      imagen: 'assets/images/proyectos/citas-veterinaria.svg',
      imagenAlt: 'Ilustración del proyecto'
    },
    {
      id: 'p6',
      nombre: 'Control de inventario para taller de confección',
      categoria: 'Datos',
      cliente: 'Taller de confección (cliente ficticio)',
      anio: 2023,
      descripcion: 'Modelo de datos y alertas de inventario de materias primas.',
      detalle: 'Se organizaron referencias de telas e insumos y se crearon alertas cuando un insumo baja del mínimo.',
      resultados: ['Alertas de inventario mínimo', 'Referencias unificadas'],
      imagen: 'assets/images/proyectos/inventario-confeccion.svg',
      imagenAlt: 'Ilustración del proyecto'
    }
  ],

  /* ---------- Equipo (PERSONAS FICTICIAS) ----------
     foto: ruta opcional (retratos ILUSTRADOS de muestra). Vacío = se muestran las iniciales. */
  equipo: [
    { nombre: 'Mariana Ocampo Ruiz', cargo: 'Gerente general', especialidad: 'Estrategia y gestión de proyectos',
      descripcion: 'Ingeniera industrial. Lidera la relación con los clientes y la planeación de cada proyecto.', foto: 'assets/images/equipo/mariana-ocampo.svg' },
    { nombre: 'Julián Arango Pérez', cargo: 'Director de tecnología', especialidad: 'Desarrollo de software',
      descripcion: 'Ingeniero de sistemas. Diseña la arquitectura de las aplicaciones a la medida.', foto: 'assets/images/equipo/julian-arango.svg' },
    { nombre: 'Daniela Restrepo Gil', cargo: 'Líder de analítica', especialidad: 'Datos e indicadores',
      descripcion: 'Estadística. Convierte la información de las empresas en tableros útiles.', foto: 'assets/images/equipo/daniela-restrepo.svg' },
    { nombre: 'Camilo Henao Ríos', cargo: 'Coordinador de formación', especialidad: 'Capacitación y adopción',
      descripcion: 'Licenciado en educación. Diseña los talleres y acompaña a los equipos de los clientes.', foto: 'assets/images/equipo/camilo-henao.svg' }
  ],

  /* ---------- Testimonios (DEMOSTRATIVOS, no son opiniones reales) ---------- */
  testimonios: [
    { nombre: 'Andrea Salazar', empresa: 'Distribuidora de alimentos (ficticia)', servicio: 'Software a la medida',
      comentario: 'Los vendedores aprendieron a usar la aplicación en una semana y ya no perdemos pedidos.' },
    { nombre: 'Felipe Cardona', empresa: 'Cadena de ferreterías (ficticia)', servicio: 'Analítica de datos',
      comentario: 'Por fin vemos las cuatro sedes en una sola pantalla. Las reuniones de los lunes son más cortas.' },
    { nombre: 'Lucía Montoya', empresa: 'Cooperativa agrícola (ficticia)', servicio: 'Capacitación de equipos',
      comentario: 'Los talleres fueron prácticos y con ejemplos de nuestro propio trabajo.' }
  ],

  /* ---------- Preguntas frecuentes ---------- */
  preguntasFrecuentes: [
    { pregunta: '¿Trabajan con empresas fuera del Eje Cafetero?',
      respuesta: 'Sí. Los diagnósticos, el desarrollo y la mayoría de las capacitaciones se pueden hacer de forma virtual en todo el país.' },
    { pregunta: '¿Cuánto cuesta un proyecto?',
      respuesta: 'Depende del alcance. Después del diagnóstico entregamos una propuesta por etapas con el valor de cada una, para que usted decida hasta dónde avanzar.' },
    { pregunta: '¿Cuánto tiempo tarda un proyecto de software?',
      respuesta: 'Un proyecto pequeño suele tomar entre 6 y 10 semanas. El cronograma exacto queda por escrito en la propuesta.' },
    { pregunta: '¿Qué pasa después de la entrega?',
      respuesta: 'Todos los proyectos incluyen 60 días de soporte sin costo. Después puede contratar un plan de soporte mensual.' },
    { pregunta: '¿Cómo protegen la información de mi empresa?',
      respuesta: 'Firmamos un acuerdo de confidencialidad y tratamos los datos personales según la Ley 1581 de 2012 y nuestra política de tratamiento de datos.' }
  ],

  /* ---------- Contacto (DATOS FICTICIOS) ---------- */
  contacto: {
    correo: 'contacto@cumbrera.example',
    telefono: '+57 300 000 0000',
    telefonoEnlace: '+573000000000',      // solo números con indicativo, para el enlace tel:
    direccion: 'Carrera 0 # 00-00, Oficina 000',
    ciudad: 'Pereira, Risaralda, Colombia',
    horarios: [
      'Lunes a viernes: 8:00 a. m. a 6:00 p. m.',
      'Sábados: 9:00 a. m. a 12:00 m.',
      'Domingos y festivos: cerrado'
    ],
    // Enlace a Google Maps (búsqueda por ciudad para no apuntar a una dirección real).
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Pereira%2C+Risaralda'
  },

  /* ---------- WhatsApp ---------- */
  whatsapp: {
    activo: true,
    numero: '573000000000',            // indicativo + número, sin "+" ni espacios (FICTICIO)
    mensaje: 'Hola, vengo de la página web de Cumbrera y quiero más información.',
    textoBoton: 'Escríbanos por WhatsApp'
  },

  /* ---------- Redes sociales (DEMOSTRATIVAS) ----------
     Mientras sean de demostración apuntan a la página principal de cada red.
     url vacío = la red no se muestra. */
  redes: [
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/' },
    { nombre: 'Instagram', url: 'https://www.instagram.com/' },
    { nombre: 'Facebook', url: 'https://www.facebook.com/' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/' }
  ],

  /* ---------- Responsable del tratamiento de datos (política de privacidad) ---------- */
  privacidad: {
    responsable: 'Cumbrera Soluciones Digitales S.A.S.',
    correoDatos: 'datos@cumbrera.example',
    fechaActualizacion: '1 de diciembre de 2026'
  }
};
