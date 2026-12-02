/* =====================================================================
   ECOM-002 · Configuración de la tienda (LO QUE SE EDITA POR CLIENTE)
   Marca, contacto, envíos, cupones, categorías y territorio.
   Los productos están en js/productos.js. Los textos legales, en js/contenido.js.
   Todos los datos de KUBIK Tech son FICTICIOS.
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

KUBIK.config = {
  // Cambie este número cuando edite productos/categorías en los archivos:
  // así se descartan los cambios guardados por el panel de demostración.
  version: '2026-12-02',

  marca: {
    nombre: 'KUBIK Tech',
    nombreCorto: 'KUBIK',
    eslogan: 'Tecnología para llevar tus ideas más lejos.',
    // Logo: texto + sufijo dibujados por código. Para usar un archivo: imagen: 'assets/logo.svg'
    logo: { texto: 'KUBIK', sufijo: 'tech', imagen: '' },
    ciudad: 'Medellín, Colombia',
    legal: { razonSocial: 'KUBIK Tech S.A.S. (ficticia)', nit: '000.000.000-0 (ficticio)' },
    contacto: {
      correo: 'hola@kubik.example',
      telefono: '+57 300 000 0000',
      whatsappEnlace: '573000000000',
      direccion: 'Carrera 00 # 00-00, El Poblado, Medellín (ficticia)',
      horario: 'Lunes a sábado, 9:00 a. m. a 7:00 p. m.'
    },
    redes: [
      { nombre: 'Instagram', url: '#' },
      { nombre: 'TikTok', url: '#' },
      { nombre: 'YouTube', url: '#' }
    ],
    franja: [
      'Tienda de demostración: no se venden productos reales',
      'Envío estándar gratis desde {envioGratis} (condición de ejemplo)',
      'Compara hasta 4 productos lado a lado'
    ],
    hero: {
      antetitulo: 'Temporada de lanzamientos',
      titulo: 'Tecnología para llevar tus ideas más lejos.',
      texto: 'Smartphones, portátiles, audio y gaming con fichas técnicas claras y un comparador que te dice en qué se diferencian.',
      productoPrincipal: 'KT-PC01',
      productosSecundarios: ['KT-SP01', 'KT-AU02']
    },
    promo: {
      titulo: 'Arma tu escritorio',
      texto: 'Monitor, teclado y mouse que trabajan juntos. Usa el cupón de ejemplo {cupon} en tu primera compra de demostración.',
      categoria: 'monitores'
    }
  },

  config: {
    moneda: 'COP',
    modoDemostracion: true,
    envioGratisDesde: 300000,
    maxPorLinea: 10,
    pocasUnidades: 3,          // con esta cantidad o menos se muestra «Últimas unidades»
    diasCambio: 30,
    metodosEntrega: [
      { id: 'estandar', nombre: 'Envío estándar', detalle: '3 a 5 días hábiles (ejemplo)', costo: 15000, gratisConUmbral: true },
      { id: 'express', nombre: 'Envío express', detalle: '1 a 2 días hábiles en ciudades principales (ejemplo)', costo: 29000 },
      { id: 'recoger', nombre: 'Recoger en tienda', detalle: 'Medellín · El Poblado (dirección ficticia)', costo: 0, sinDireccion: true }
    ],
    // Cupones DEMOSTRATIVOS. tipo: 'porcentaje' | 'valor'. tope: descuento máximo en pesos.
    cupones: [
      { codigo: 'KUBIK10', tipo: 'porcentaje', valor: 10, tope: 150000, minimo: 500000, descripcion: '10 % de descuento en compras desde $500.000 (máximo $150.000)' },
      { codigo: 'BIENVENIDA', tipo: 'valor', valor: 30000, minimo: 200000, descripcion: '$30.000 de descuento en compras desde $200.000' }
    ],
    rangosPrecio: [
      { id: 'r1', etiqueta: 'Hasta $300.000', min: 0, max: 300000 },
      { id: 'r2', etiqueta: '$300.000 a $1.000.000', min: 300001, max: 1000000 },
      { id: 'r3', etiqueta: '$1.000.000 a $3.000.000', min: 1000001, max: 3000000 },
      { id: 'r4', etiqueta: 'Más de $3.000.000', min: 3000001, max: Infinity }
    ],
    // Conexión futura (ver DOCUMENTACION-INTEGRACIONES.md). Vacío = modo demostración.
    integraciones: { supabaseUrl: '', supabaseAnonKey: '' }
  },

  /* Categorías. "specs" define qué especificaciones aplican, en qué orden se
     muestran y cómo se comparan. num: valor numérico comparable; mejor: 'mayor'
     o 'menor' indica cuál conviene. filtro: aparece como filtro técnico cuando
     se elige SOLO esa categoría. */
  categorias: [
    { id: 'smartphones', nombre: 'Smartphones', corto: 'Celulares', icono: 'smartphone', tono: '#ECE8FF',
      descripcion: 'Pantallas fluidas, cámaras versátiles y baterías para todo el día.',
      specs: [
        { clave: 'pantalla', etiqueta: 'Pantalla' },
        { clave: 'procesador', etiqueta: 'Procesador' },
        { clave: 'ram', etiqueta: 'Memoria RAM', num: true, mejor: 'mayor', filtro: true },
        { clave: 'almacenamiento', etiqueta: 'Almacenamiento', num: true, mejor: 'mayor', filtro: true },
        { clave: 'bateria', etiqueta: 'Batería', num: true, mejor: 'mayor' },
        { clave: 'camara', etiqueta: 'Cámara principal', num: true, mejor: 'mayor' },
        { clave: 'carga', etiqueta: 'Carga rápida', num: true, mejor: 'mayor' },
        { clave: 'sistema', etiqueta: 'Sistema operativo' }
      ] },
    { id: 'computadores', nombre: 'Computadores y portátiles', corto: 'Computadores', icono: 'laptop', tono: '#E2F8F5',
      descripcion: 'Equipos para estudiar, crear y jugar, con la ficha técnica completa.',
      specs: [
        { clave: 'procesador', etiqueta: 'Procesador' },
        { clave: 'ram', etiqueta: 'Memoria RAM', num: true, mejor: 'mayor', filtro: true },
        { clave: 'almacenamiento', etiqueta: 'Almacenamiento', num: true, mejor: 'mayor', filtro: true },
        { clave: 'pantalla', etiqueta: 'Pantalla' },
        { clave: 'grafica', etiqueta: 'Gráfica', filtro: true },
        { clave: 'peso', etiqueta: 'Peso', num: true, mejor: 'menor' },
        { clave: 'bateria', etiqueta: 'Autonomía', num: true, mejor: 'mayor' },
        { clave: 'sistema', etiqueta: 'Sistema operativo' }
      ] },
    { id: 'tablets', nombre: 'Tablets', corto: 'Tablets', icono: 'tablet', tono: '#EEF1F8',
      descripcion: 'Para leer, dibujar, ver series y trabajar en movimiento.',
      specs: [
        { clave: 'pantalla', etiqueta: 'Pantalla' },
        { clave: 'procesador', etiqueta: 'Procesador' },
        { clave: 'ram', etiqueta: 'Memoria RAM', num: true, mejor: 'mayor' },
        { clave: 'almacenamiento', etiqueta: 'Almacenamiento', num: true, mejor: 'mayor', filtro: true },
        { clave: 'bateria', etiqueta: 'Batería', num: true, mejor: 'mayor' },
        { clave: 'conectividad', etiqueta: 'Conectividad', filtro: true },
        { clave: 'lapiz', etiqueta: 'Lápiz digital' }
      ] },
    { id: 'audio', nombre: 'Audio y audífonos', corto: 'Audio', icono: 'headphones', tono: '#FFF0E4',
      descripcion: 'Audífonos, parlantes y barras de sonido para cada forma de escuchar.',
      specs: [
        { clave: 'tipo', etiqueta: 'Tipo', filtro: true },
        { clave: 'conectividad', etiqueta: 'Conectividad' },
        { clave: 'autonomia', etiqueta: 'Autonomía', num: true, mejor: 'mayor' },
        { clave: 'cancelacion', etiqueta: 'Cancelación de ruido', filtro: true },
        { clave: 'resistencia', etiqueta: 'Resistencia al agua' },
        { clave: 'peso', etiqueta: 'Peso', num: true, mejor: 'menor' }
      ] },
    { id: 'gaming', nombre: 'Gaming', corto: 'Gaming', icono: 'gamepad', tono: '#E9E4FF',
      descripcion: 'Consolas, controles, audio y streaming para jugar en serio.',
      specs: [
        { clave: 'tipo', etiqueta: 'Tipo', filtro: true },
        { clave: 'pantalla', etiqueta: 'Pantalla' },
        { clave: 'almacenamiento', etiqueta: 'Almacenamiento', num: true, mejor: 'mayor' },
        { clave: 'conectividad', etiqueta: 'Conectividad', filtro: true },
        { clave: 'compatibilidad', etiqueta: 'Compatibilidad' },
        { clave: 'autonomia', etiqueta: 'Autonomía', num: true, mejor: 'mayor' },
        { clave: 'patron', etiqueta: 'Patrón polar' },
        { clave: 'iluminacion', etiqueta: 'Iluminación' }
      ] },
    { id: 'monitores', nombre: 'Monitores y periféricos', corto: 'Monitores', icono: 'monitor', tono: '#E5F3FF',
      descripcion: 'Monitores, teclados y mouse para armar un escritorio cómodo.',
      specs: [
        { clave: 'tipo', etiqueta: 'Tipo', filtro: true },
        { clave: 'tamano', etiqueta: 'Tamaño', num: true, mejor: 'mayor' },
        { clave: 'resolucion', etiqueta: 'Resolución', num: true, mejor: 'mayor', filtro: true },
        { clave: 'frecuencia', etiqueta: 'Frecuencia de actualización', num: true, mejor: 'mayor' },
        { clave: 'panel', etiqueta: 'Tecnología del panel' },
        { clave: 'distribucion', etiqueta: 'Distribución' },
        { clave: 'sensor', etiqueta: 'Sensor', num: true, mejor: 'mayor' },
        { clave: 'conectividad', etiqueta: 'Conectividad' },
        { clave: 'autonomia', etiqueta: 'Autonomía', num: true, mejor: 'mayor' },
        { clave: 'peso', etiqueta: 'Peso', num: true, mejor: 'menor' }
      ] },
    { id: 'smarthome', nombre: 'Smart Home', corto: 'Smart Home', icono: 'home', tono: '#E3F7EE',
      descripcion: 'Luces, cámaras, cerraduras y parlantes que se controlan desde el celular.',
      specs: [
        { clave: 'tipo', etiqueta: 'Tipo', filtro: true },
        { clave: 'conectividad', etiqueta: 'Conectividad', filtro: true },
        { clave: 'resolucion', etiqueta: 'Resolución de video' },
        { clave: 'funciones', etiqueta: 'Funciones' },
        { clave: 'alimentacion', etiqueta: 'Alimentación' }
      ] },
    { id: 'accesorios', nombre: 'Accesorios tecnológicos', corto: 'Accesorios', icono: 'plug', tono: '#F6F0E6',
      descripcion: 'Cargadores, baterías, hubs y wearables que completan tu equipo.',
      specs: [
        { clave: 'tipo', etiqueta: 'Tipo', filtro: true },
        { clave: 'potencia', etiqueta: 'Potencia', num: true, mejor: 'mayor' },
        { clave: 'capacidad', etiqueta: 'Capacidad', num: true, mejor: 'mayor' },
        { clave: 'puertos', etiqueta: 'Puertos' },
        { clave: 'pantalla', etiqueta: 'Pantalla' },
        { clave: 'autonomia', etiqueta: 'Autonomía', num: true, mejor: 'mayor' },
        { clave: 'resistencia', etiqueta: 'Resistencia al agua' },
        { clave: 'compatibilidad', etiqueta: 'Compatibilidad' }
      ] }
  ],

  etiquetas: {
    nuevo: 'Nuevo',
    oferta: 'Oferta',
    'mas-vendido': 'Más vendido',
    destacado: 'Destacado'
  },

  // Colombia: 32 departamentos y Bogotá D. C., con su capital (sugerida en el campo Ciudad).
  territorio: [
    { nombre: 'Amazonas', capital: 'Leticia' },
    { nombre: 'Antioquia', capital: 'Medellín' },
    { nombre: 'Arauca', capital: 'Arauca' },
    { nombre: 'Atlántico', capital: 'Barranquilla' },
    { nombre: 'Bogotá D. C.', capital: 'Bogotá', distrito: true },
    { nombre: 'Bolívar', capital: 'Cartagena de Indias' },
    { nombre: 'Boyacá', capital: 'Tunja' },
    { nombre: 'Caldas', capital: 'Manizales' },
    { nombre: 'Caquetá', capital: 'Florencia' },
    { nombre: 'Casanare', capital: 'Yopal' },
    { nombre: 'Cauca', capital: 'Popayán' },
    { nombre: 'Cesar', capital: 'Valledupar' },
    { nombre: 'Chocó', capital: 'Quibdó' },
    { nombre: 'Córdoba', capital: 'Montería' },
    { nombre: 'Cundinamarca', capital: 'Bogotá' },
    { nombre: 'Guainía', capital: 'Inírida' },
    { nombre: 'Guaviare', capital: 'San José del Guaviare' },
    { nombre: 'Huila', capital: 'Neiva' },
    { nombre: 'La Guajira', capital: 'Riohacha' },
    { nombre: 'Magdalena', capital: 'Santa Marta' },
    { nombre: 'Meta', capital: 'Villavicencio' },
    { nombre: 'Nariño', capital: 'Pasto' },
    { nombre: 'Norte de Santander', capital: 'Cúcuta' },
    { nombre: 'Putumayo', capital: 'Mocoa' },
    { nombre: 'Quindío', capital: 'Armenia' },
    { nombre: 'Risaralda', capital: 'Pereira' },
    { nombre: 'San Andrés, Providencia y Santa Catalina', capital: 'San Andrés' },
    { nombre: 'Santander', capital: 'Bucaramanga' },
    { nombre: 'Sucre', capital: 'Sincelejo' },
    { nombre: 'Tolima', capital: 'Ibagué' },
    { nombre: 'Valle del Cauca', capital: 'Cali' },
    { nombre: 'Vaupés', capital: 'Mitú' },
    { nombre: 'Vichada', capital: 'Puerto Carreño' }
  ]
};
