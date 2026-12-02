/* =====================================================================
   ECOM-001 · DATOS DE LA TIENDA  (archivo principal para personalizar)
   JSA Ztudio · Biblioteca de soluciones digitales
   ---------------------------------------------------------------------
   TODO es FICTICIO y DEMOSTRATIVO: la marca BRAVA Studio, sus productos,
   precios, colecciones, personas y datos de contacto no existen.
   Los correos usan el dominio reservado ".example".
   ===================================================================== */

const TIENDA = {

  /* ---------- Ajustes generales ---------- */
  config: {
    modoDemostracion: true,           // franja y avisos de demostración
    moneda: 'COP',
    locale: 'es-CO',
    claveCarrito: 'brava-carrito',    // nombres en localStorage
    claveFavoritos: 'brava-favoritos',
    cantidadMaxima: 10,               // máximo por línea del carrito
    // Base de datos (opcional). Vacío = MODO DEMOSTRACIÓN: el panel y los pedidos
    // funcionan solo en este navegador. Para pedidos reales ver GUIA-SUPABASE.md.
    supabase: { url: '', anonKey: '' },
    // Acceso al panel en modo demostración (NO es seguridad real: solo para enseñar).
    panelDemo: { correo: 'demo@brava.example', clave: 'demo1234' },
    envioGratisDesde: 250000,         // umbral demostrativo; aplica a los métodos con gratisConUmbral: true
    diasCambio: 30,                   // días para cambios (se muestra en detalle y condiciones)
    metodosEntrega: [
      { id: 'estandar', nombre: 'Envío estándar', detalle: '3 a 5 días hábiles (demostrativo)', costo: 12000, gratisConUmbral: true },
      { id: 'express', nombre: 'Envío express', detalle: '1 a 2 días hábiles en ciudades principales (demostrativo)', costo: 22000 },
      { id: 'recoger', nombre: 'Recoger en tienda', detalle: 'Bogotá · Chapinero (dirección ficticia)', costo: 0 }
    ],
    // Métodos de pago SOLO ilustrativos: ninguno cobra ni se conecta a una pasarela.
    metodosPago: [
      { id: 'contraentrega', nombre: 'Pago contra entrega', detalle: 'Ilustrativo: en una tienda real se paga al recibir.' },
      { id: 'pasarela', nombre: 'Pago en línea (PSE, tarjeta, Nequi)', detalle: 'Ilustrativo: requiere conectar una pasarela como Wompi, ePayco o Mercado Pago.' }
    ]
  },

  /* ---------- Marca ---------- */
  marca: {
    nombre: 'BRAVA Studio',
    nombreCorto: 'BRAVA',
    eslogan: 'Ropa con carácter para la calle',
    // Logotipo: texto + sufijo pequeño. Si el cliente tiene logo en archivo, ponga la ruta
    // en "imagen" (por ejemplo 'assets/logo.svg') y se mostrará en lugar del texto.
    logo: { texto: 'BRAVA', sufijo: 'studio', imagen: '' },
    // Datos legales del vendedor (aparecen en condiciones y privacidad). Ficticios.
    legal: { razonSocial: 'BRAVA Studio S.A.S. (ficticia)', nit: '000.000.000-0 (ficticio)', ciudad: 'Bogotá D.C.' },
    beneficios: [
      { icono: 'camion', titulo: 'Envío gratis', texto: 'desde {envioGratis}*' },
      { icono: 'cambio', titulo: 'Cambios gratis', texto: 'durante {diasCambio} días*' },
      { icono: 'check', titulo: 'Pago contra entrega', texto: 'en ciudades principales*' }
    ],
    cinta: ['Nueva colección Lima Ácida', 'Hecho en Colombia', 'Sin género', 'Edición limitada'],
    franja: [
      'Nueva colección Lima Ácida ya disponible',
      'Envío gratis desde {envioGratis} (condición demostrativa)',
      'Cambios gratis durante {diasCambio} días (demostrativo)'
    ],
    hero: {
      antetitulo: 'Colección otoño urbano · Hecho en Colombia (demo)',
      titulo: ['Viste', 'tu', 'propia', 'ruta'],
      texto: 'Prendas oversize, cortes amplios y colores que no piden permiso. Diseñadas para caminar la ciudad a tu manera.',
      boton: 'Explorar la colección',
      productos: ['BRV-005', 'BRV-001', 'BRV-009']   // prendas de la composición del hero
    },
    historia: {
      productos: ['BRV-007', 'BRV-013'],              // prendas que ilustran la sección
      titulo: 'Nacimos en la calle, no en una pasarela',
      parrafos: [
        'BRAVA Studio empezó en 2019 en un taller de Chapinero, Bogotá, con tres amigos, una máquina plana y una idea: hacer ropa urbana con identidad propia, sin copiar lo que llega de afuera.',
        'Hoy diseñamos colecciones cortas, producidas en talleres locales y pensadas para durar. Cada prenda nace de algo que vimos en la ciudad: un grafiti, un bus, un parque a las seis de la tarde.'
      ],
      pilares: [
        { titulo: 'Atrevida', texto: 'Colores y proporciones que se notan.' },
        { titulo: 'Local', texto: 'Diseño y confección en Colombia (ficticio).' },
        { titulo: 'Durable', texto: 'Telas pesadas y costuras reforzadas.' },
        { titulo: 'Sin género', texto: 'Tallas pensadas para cualquier cuerpo.' }
      ],
      cifras: [
        { valor: '2019', texto: 'año de fundación (ficticio)' },
        { valor: '3', texto: 'colecciones por año' },
        { valor: '100 %', texto: 'algodón en camisetas y hoodies' }
      ]
    },
    contacto: {
      correo: 'hola@brava.example',
      whatsapp: '+57 300 000 0000',
      whatsappEnlace: '573000000000',
      direccion: 'Calle 00 # 00-00, Chapinero, Bogotá (ficticia)',
      horario: 'Lunes a sábado, 10:00 a. m. a 7:00 p. m.'
    },
    redes: [
      { nombre: 'Instagram', url: 'https://www.instagram.com/' },
      { nombre: 'TikTok', url: 'https://www.tiktok.com/' },
      { nombre: 'Pinterest', url: 'https://www.pinterest.com/' }
    ]
  },

  /* ---------- Colecciones ----------
     tono: color de fondo de las tarjetas de esa colección. */
  colecciones: [
    { id: 'asfalto', nombre: 'Asfalto', tono: '#D9D3CC',
      descripcion: 'Básicos pesados en tonos de ciudad: gris concreto, negro y crudo. La base de todo lo demás.' },
    { id: 'lima-acida', nombre: 'Lima Ácida', tono: '#E3EDB8',
      descripcion: 'Nuestra colección más ruidosa: verde lima, ciruela y gráficos inspirados en los avisos de neón.' },
    { id: 'domingo-libre', nombre: 'Domingo Libre', tono: '#E6DDE6',
      descripcion: 'Prendas sueltas para la ciclovía, el parque y el plan sin plan. Malva, arena y lavados suaves.' }
  ],

  /* ---------- Categorías ---------- */
  categorias: [
    { id: 'camisetas', nombre: 'Camisetas' },
    { id: 'hoodies', nombre: 'Hoodies y sudaderas' },
    { id: 'pantalones', nombre: 'Pantalones' },
    { id: 'chaquetas', nombre: 'Chaquetas' },
    { id: 'accesorios', nombre: 'Accesorios' }
  ],

  /* ---------- Colores disponibles (nombre y código) ---------- */
  colores: {
    negro: { nombre: 'Negro', hex: '#1F1B22' },
    ciruela: { nombre: 'Ciruela', hex: '#4A2C4B' },
    marfil: { nombre: 'Marfil', hex: '#EFE9DF' },
    lima: { nombre: 'Lima', hex: '#B8D943' },
    malva: { nombre: 'Malva', hex: '#A69BA6' },
    concreto: { nombre: 'Gris concreto', hex: '#8E8A86' },
    arena: { nombre: 'Arena', hex: '#CDB89A' },
    oliva: { nombre: 'Oliva', hex: '#6B6B3A' },
    denim: { nombre: 'Denim', hex: '#3E5873' },
    ladrillo: { nombre: 'Ladrillo', hex: '#A2513A' }
  },

  /* Orden en que se muestran las tallas en filtros (las que no estén aquí van al final) */
  ordenTallas: ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '35-38', '39-43', 'Única'],

  /* Rangos del filtro de precio (min excluido salvo 0, max incluido) */
  rangosPrecio: [
    { id: 'todos', nombre: 'Todos los precios', min: 0, max: Infinity },
    { id: 'r1', nombre: 'Hasta $100.000', min: 0, max: 100000 },
    { id: 'r2', nombre: '$100.000 a $200.000', min: 100000, max: 200000 },
    { id: 'r3', nombre: 'Más de $200.000', min: 200000, max: Infinity }
  ],

  /* ---------- Productos ----------
     id: único · tipo: dibujo de la prenda (camiseta, oversize, hoodie, buzo,
     cargo, jogger, jean, bomber, chaqueta-jean, cortavientos, gorra, gorro,
     bolso, rinonera, medias) · estampado: grafico | franja | logo | numero | liso
     precioAnterior: null si no hay promoción · lanzamiento: AAAA-MM-DD
     disponibilidad: disponible | pocas | agotado (demostrativo)
     etiquetas: nuevo, promo, edicion-limitada, mas-vendido */
  productos: [
    { id: 'BRV-001', nombre: 'Camiseta Ruta Libre', tipo: 'oversize', estampado: 'grafico', categoria: 'camisetas', coleccion: 'lima-acida',
      precio: 89900, precioAnterior: null, tallas: ['S', 'M', 'L', 'XL'], colores: ['negro', 'marfil'], lanzamiento: '2026-11-20',
      disponibilidad: 'disponible', etiquetas: ['nuevo', 'mas-vendido'], relevancia: 1,
      descripcion: 'Camiseta oversize de algodón peinado de 220 g con gráfico frontal en serigrafía. Hombro caído y cuello reforzado.' },
    { id: 'BRV-002', nombre: 'Camiseta Concreto', tipo: 'camiseta', estampado: 'logo', categoria: 'camisetas', coleccion: 'asfalto',
      precio: 69900, precioAnterior: null, tallas: ['XS', 'S', 'M', 'L', 'XL'], colores: ['concreto', 'negro', 'marfil'], lanzamiento: '2026-08-02',
      disponibilidad: 'disponible', etiquetas: ['mas-vendido'], relevancia: 2,
      descripcion: 'El básico de la casa: corte recto, algodón 100 % y logo bordado pequeño en el pecho.' },
    { id: 'BRV-003', nombre: 'Camiseta Línea 26', tipo: 'camiseta', estampado: 'franja', categoria: 'camisetas', coleccion: 'domingo-libre',
      precio: 59900, precioAnterior: 79900, tallas: ['S', 'M', 'L'], colores: ['malva', 'marfil'], lanzamiento: '2026-06-15',
      disponibilidad: 'pocas', etiquetas: ['promo'], relevancia: 8,
      descripcion: 'Camiseta de algodón lavado con franja horizontal inspirada en las rutas de bus de la ciudad.' },
    { id: 'BRV-004', nombre: 'Camiseta Neón 09', tipo: 'oversize', estampado: 'numero', categoria: 'camisetas', coleccion: 'lima-acida',
      precio: 84900, precioAnterior: null, tallas: ['M', 'L', 'XL'], colores: ['ciruela', 'lima'], lanzamiento: '2026-11-05',
      disponibilidad: 'disponible', etiquetas: ['nuevo'], relevancia: 5,
      descripcion: 'Oversize con número de dorsal estampado en la espalda y el frente. Tela pesada que no se deforma.' },
    { id: 'BRV-005', nombre: 'Hoodie Bravo', tipo: 'hoodie', estampado: 'grafico', categoria: 'hoodies', coleccion: 'lima-acida',
      precio: 189900, precioAnterior: null, tallas: ['S', 'M', 'L', 'XL'], colores: ['negro', 'ciruela'], lanzamiento: '2026-11-18',
      disponibilidad: 'disponible', etiquetas: ['nuevo', 'mas-vendido'], relevancia: 3,
      descripcion: 'Hoodie de felpa perchada de 380 g, capota doble y bolsillo canguro. Gráfico frontal en relieve.' },
    { id: 'BRV-006', nombre: 'Hoodie Neblina', tipo: 'hoodie', estampado: 'liso', categoria: 'hoodies', coleccion: 'domingo-libre',
      precio: 149900, precioAnterior: 179900, tallas: ['XS', 'S', 'M', 'L'], colores: ['malva', 'arena'], lanzamiento: '2026-05-10',
      disponibilidad: 'disponible', etiquetas: ['promo'], relevancia: 9,
      descripcion: 'Hoodie liso de lavado suave, ideal para la ciclovía del domingo. Puños y pretina en rib.' },
    { id: 'BRV-007', nombre: 'Buzo Cuello Redondo Asfalto', tipo: 'buzo', estampado: 'logo', categoria: 'hoodies', coleccion: 'asfalto',
      precio: 159900, precioAnterior: null, tallas: ['S', 'M', 'L', 'XL'], colores: ['concreto', 'negro'], lanzamiento: '2026-09-01',
      disponibilidad: 'disponible', etiquetas: [], relevancia: 10,
      descripcion: 'Sudadera cuello redondo de felpa, logo bordado y costuras planas. Combina con todo.' },
    { id: 'BRV-008', nombre: 'Buzo Edición Lima', tipo: 'buzo', estampado: 'franja', categoria: 'hoodies', coleccion: 'lima-acida',
      precio: 169900, precioAnterior: null, tallas: ['M', 'L'], colores: ['lima'], lanzamiento: '2026-11-25',
      disponibilidad: 'pocas', etiquetas: ['nuevo', 'edicion-limitada'], relevancia: 4,
      descripcion: 'Edición limitada de 150 unidades (ficticio) en verde lima con franja ciruela en las mangas.' },
    { id: 'BRV-009', nombre: 'Cargo Ruta Norte', tipo: 'cargo', estampado: 'liso', categoria: 'pantalones', coleccion: 'asfalto',
      precio: 179900, precioAnterior: null, tallas: ['28', '30', '32', '34', '36'], colores: ['oliva', 'negro', 'arena'], lanzamiento: '2026-10-12',
      disponibilidad: 'disponible', etiquetas: ['mas-vendido'], relevancia: 6,
      descripcion: 'Pantalón cargo de dril pesado, bota amplia, seis bolsillos y cintura con cordón ajustable.' },
    { id: 'BRV-010', nombre: 'Jogger Parque', tipo: 'jogger', estampado: 'franja', categoria: 'pantalones', coleccion: 'domingo-libre',
      precio: 129900, precioAnterior: 149900, tallas: ['S', 'M', 'L', 'XL'], colores: ['malva', 'concreto'], lanzamiento: '2026-04-20',
      disponibilidad: 'disponible', etiquetas: ['promo'], relevancia: 12,
      descripcion: 'Jogger de felpa con franja lateral y puño en el tobillo. Para moverse sin pensar.' },
    { id: 'BRV-011', nombre: 'Jean Ancho Calle 19', tipo: 'jean', estampado: 'liso', categoria: 'pantalones', coleccion: 'asfalto',
      precio: 169900, precioAnterior: null, tallas: ['28', '30', '32', '34'], colores: ['denim', 'negro'], lanzamiento: '2026-09-22',
      disponibilidad: 'disponible', etiquetas: [], relevancia: 11,
      descripcion: 'Jean de corte ancho, tiro alto y denim rígido de 13 oz con lavado medio.' },
    { id: 'BRV-012', nombre: 'Cargo Ácido', tipo: 'cargo', estampado: 'liso', categoria: 'pantalones', coleccion: 'lima-acida',
      precio: 189900, precioAnterior: null, tallas: ['30', '32', '34'], colores: ['ciruela'], lanzamiento: '2026-11-12',
      disponibilidad: 'agotado', etiquetas: ['nuevo'], relevancia: 14,
      descripcion: 'Cargo en ciruela con cremalleras lima en los bolsillos laterales. Agotado en la demostración.' },
    { id: 'BRV-013', nombre: 'Bomber Tráfico', tipo: 'bomber', estampado: 'liso', categoria: 'chaquetas', coleccion: 'lima-acida',
      precio: 269900, precioAnterior: null, tallas: ['S', 'M', 'L', 'XL'], colores: ['negro', 'oliva'], lanzamiento: '2026-11-01',
      disponibilidad: 'disponible', etiquetas: ['nuevo'], relevancia: 7,
      descripcion: 'Bomber acolchada con forro interior lima, puños en rib y bolsillo para el celular en la manga.' },
    { id: 'BRV-014', nombre: 'Chaqueta Jean Taller', tipo: 'chaqueta-jean', estampado: 'liso', categoria: 'chaquetas', coleccion: 'asfalto',
      precio: 229900, precioAnterior: 259900, tallas: ['S', 'M', 'L'], colores: ['denim', 'negro'], lanzamiento: '2026-03-15',
      disponibilidad: 'disponible', etiquetas: ['promo'], relevancia: 13,
      descripcion: 'Chaqueta de jean clásica con botones metálicos y parche bordado BRAVA en la espalda.' },
    { id: 'BRV-015', nombre: 'Cortavientos Domingo', tipo: 'cortavientos', estampado: 'franja', categoria: 'chaquetas', coleccion: 'domingo-libre',
      precio: 199900, precioAnterior: null, tallas: ['S', 'M', 'L', 'XL'], colores: ['malva', 'ladrillo'], lanzamiento: '2026-07-07',
      disponibilidad: 'pocas', etiquetas: [], relevancia: 15,
      descripcion: 'Cortavientos liviano, repelente al agua, con capota guardable y franja contrastante.' },
    { id: 'BRV-016', nombre: 'Gorra Brava 5 Paneles', tipo: 'gorra', estampado: 'logo', categoria: 'accesorios', coleccion: 'asfalto',
      precio: 69900, precioAnterior: null, tallas: ['Única'], colores: ['negro', 'arena'], lanzamiento: '2026-08-18',
      disponibilidad: 'disponible', etiquetas: ['mas-vendido'], relevancia: 16,
      descripcion: 'Gorra de cinco paneles en algodón con logo bordado y cierre ajustable.' },
    { id: 'BRV-017', nombre: 'Gorro Lima', tipo: 'gorro', estampado: 'logo', categoria: 'accesorios', coleccion: 'lima-acida',
      precio: 49900, precioAnterior: null, tallas: ['Única'], colores: ['lima'], lanzamiento: '2026-11-22',
      disponibilidad: 'disponible', etiquetas: ['nuevo'], relevancia: 17,
      descripcion: 'Gorro de punto con doblez y etiqueta tejida. Una sola talla y un solo color: lima.' },
    { id: 'BRV-018', nombre: 'Tote Mercado', tipo: 'bolso', estampado: 'grafico', categoria: 'accesorios', coleccion: 'domingo-libre',
      precio: 39900, precioAnterior: 49900, tallas: ['Única'], colores: ['marfil'], lanzamiento: '2026-02-11',
      disponibilidad: 'disponible', etiquetas: ['promo'], relevancia: 19,
      descripcion: 'Bolso tote de lona gruesa con gráfico frontal. Aguanta el mercado de la semana.' },
    { id: 'BRV-019', nombre: 'Riñonera Ruta', tipo: 'rinonera', estampado: 'liso', categoria: 'accesorios', coleccion: 'asfalto',
      precio: 89900, precioAnterior: null, tallas: ['Única'], colores: ['negro', 'oliva'], lanzamiento: '2026-10-01',
      disponibilidad: 'disponible', etiquetas: [], relevancia: 18,
      descripcion: 'Riñonera de nailon resistente, dos compartimentos y correa ajustable para cruzar al pecho.' },
    { id: 'BRV-020', nombre: 'Medias Pack x3', tipo: 'medias', estampado: 'franja', categoria: 'accesorios', coleccion: 'domingo-libre',
      precio: 44900, precioAnterior: null, tallas: ['35-38', '39-43'], colores: ['marfil', 'malva'], lanzamiento: '2026-06-01',
      disponibilidad: 'disponible', etiquetas: [], relevancia: 20,
      descripcion: 'Paquete de tres pares de medias altas de algodón con franjas tejidas.' }
  ],

  /* ---------- Departamentos de Colombia (checkout) ---------- */
  departamentos: ['Amazonas', 'Antioquia', 'Arauca', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Casanare',
    'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'Guainía', 'Guaviare', 'Huila', 'La Guajira', 'Magdalena', 'Meta', 'Nariño',
    'Norte de Santander', 'Putumayo', 'Quindío', 'Risaralda', 'San Andrés y Providencia', 'Santander', 'Sucre', 'Tolima',
    'Valle del Cauca', 'Vaupés', 'Vichada']
};
