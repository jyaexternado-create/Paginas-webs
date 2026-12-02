/* =====================================================================
   ECOM-002 · Datos y estado de la tienda
   KUBIK.datos  → catálogo, categorías y ajustes (archivos + cambios del panel demo)
   KUBIK.tienda → carrito, cupón, favoritos, comparador y pedidos de demostración
   Todo se guarda en localStorage de ESTE navegador. Para un backend real,
   reemplace este archivo por llamadas a su API (ver DOCUMENTACION-INTEGRACIONES.md).
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK;
  const CLAVES = { admin: 'kubik-admin', carrito: 'kubik-carrito', favoritos: 'kubik-favoritos', comparar: 'kubik-comparar', cupon: 'kubik-cupon', pedidos: 'kubik-pedidos-demo' };
  K.CLAVES = CLAVES;
  const copia = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === Infinity ? 'Infinity' : v)), (k, v) => (v === 'Infinity' ? Infinity : v));

  /* =================== DATOS =================== */
  const base = { marca: K.config.marca, config: K.config.config, categorias: K.config.categorias, productos: K.productos };
  let cambios = K.leer(CLAVES.admin, null);
  if (!cambios || cambios.version !== K.config.version) cambios = null;

  const datos = {
    hayCambios: () => !!cambios,
    ajustes() {
      const a = cambios && cambios.ajustes;
      return { marca: a ? a.marca : base.marca, config: a ? { ...base.config, ...a.config, integraciones: base.config.integraciones } : base.config, territorio: K.config.territorio, etiquetas: K.config.etiquetas };
    },
    categoriasTodas: () => (cambios && cambios.categorias) || base.categorias,
    categorias: () => datos.categoriasTodas().filter((c) => c.visible !== false),
    categoria: (id) => datos.categoriasTodas().find((c) => c.id === id) || null,
    productosTodos: () => (cambios && cambios.productos) || base.productos,
    // Publicados: visibles y de una categoría visible.
    productos() {
      const visibles = new Set(datos.categorias().map((c) => c.id));
      return datos.productosTodos().filter((p) => p.visible !== false && visibles.has(p.categoria));
    },
    producto: (id) => datos.productos().find((p) => p.id === id) || null,
    guardar(parte, valor) {
      const actual = cambios || { version: K.config.version };
      if (parte === 'ajustes' && !actual.ajustes) actual.ajustes = { marca: copia(base.marca), config: copia(base.config) };
      if (parte === 'productos' && !actual.productos) actual.productos = copia(base.productos);
      if (parte === 'categorias' && !actual.categorias) actual.categorias = copia(base.categorias);
      if (valor !== undefined) actual[parte] = valor;
      cambios = actual;
      return K.guardar(CLAVES.admin, cambios);
    },
    // Copias editables para el panel (no modifican nada hasta guardar).
    copiaProductos: () => copia(datos.productosTodos()),
    copiaCategorias: () => copia(datos.categoriasTodas()),
    copiaAjustes: () => copia({ marca: datos.ajustes().marca, config: datos.ajustes().config }),
    restaurar() { cambios = null; K.borrar(CLAVES.admin); },

    disponibilidad(p) {
      const u = Math.max(0, K.entero(p.existencias));
      const pocas = datos.ajustes().config.pocasUnidades;
      if (u === 0) return { estado: 'agotado', texto: 'Agotado', unidades: 0 };
      if (u <= pocas) return { estado: 'ultimas', texto: u === 1 ? 'Última unidad' : `Últimas ${u} unidades`, unidades: u };
      return { estado: 'disponible', texto: 'Disponible', unidades: u };
    },
    seleccionPorDefecto: (p) => Object.fromEntries((p.variantes || []).map((v) => [v.clave, v.opciones[0].valor])),
    // Corrige una selección: opciones inexistentes vuelven a la primera.
    seleccionValida(p, sel = {}) {
      const r = {};
      (p.variantes || []).forEach((v) => { r[v.clave] = v.opciones.some((o) => o.valor === sel[v.clave]) ? sel[v.clave] : v.opciones[0].valor; });
      return r;
    },
    precioUnitario(p, sel = {}) {
      let precio = K.entero(p.precio);
      (p.variantes || []).forEach((v) => { const o = v.opciones.find((x) => x.valor === sel[v.clave]); if (o && o.extra) precio += K.entero(o.extra); });
      return precio;
    },
    colorSeleccionado(p, sel = {}) {
      const v = (p.variantes || []).find((x) => x.clave === 'color');
      const o = v && v.opciones.find((x) => x.valor === sel.color);
      return o ? o.color : null;
    },
    textoSeleccion: (p, sel = {}) => (p.variantes || []).map((v) => `${v.etiqueta}: ${sel[v.clave]}`).join(' · '),
    nombreCompleto: (p) => `${p.marca} ${p.nombre}`,
    marcas: (lista) => [...new Set(lista.map((p) => p.marca))].sort((a, b) => a.localeCompare(b, 'es')),

    // Búsqueda por nombre, marca, categoría, características y especificaciones (sin tildes).
    buscar(texto, lista) {
      const palabras = K.normalizar(texto).split(/\s+/).filter(Boolean);
      if (!palabras.length) return lista.map((p) => ({ p, puntaje: 0 }));
      return lista.map((p) => {
        const cat = datos.categoria(p.categoria);
        const nombre = K.normalizar(`${p.marca} ${p.nombre}`);
        const resto = K.normalizar([cat && cat.nombre, p.descripcion, ...(p.caracteristicas || []), ...Object.values(p.specs || {}), ...(p.etiquetas || []).map((e) => K.config.etiquetas[e] || e), p.id].join(' '));
        let puntaje = 0;
        for (const w of palabras) {
          if (nombre.includes(w)) puntaje += 10;
          else if (resto.includes(w)) puntaje += 3;
          else return null;
        }
        return { p, puntaje };
      }).filter(Boolean);
    }
  };
  K.datos = datos;

  /* =================== ESTADO DEL COMPRADOR =================== */
  const claveLinea = (id, sel) => id + '|' + Object.keys(sel).sort().map((k) => `${k}=${sel[k]}`).join('&');
  let lineas = [];
  let favoritos = [];
  let comparar = [];
  let cupon = '';
  const avisosCarga = [];

  function maxPorProducto(p) {
    return Math.max(0, K.entero(p.existencias));
  }

  function cargar() {
    const crudas = K.leer(CLAVES.carrito, []);
    const usados = {};
    lineas = [];
    (Array.isArray(crudas) ? crudas : []).forEach((l) => {
      const p = l && datos.producto(l.id);
      if (!p) return;
      const disp = maxPorProducto(p) - (usados[p.id] || 0);
      if (disp <= 0) { avisosCarga.push(`«${datos.nombreCompleto(p)}» ya no tiene unidades y se quitó del carrito.`); return; }
      const sel = datos.seleccionValida(p, l.sel || {});
      let cant = Math.min(Math.max(1, K.entero(l.cant) || 1), K.datos.ajustes().config.maxPorLinea, disp);
      const clave = claveLinea(p.id, sel);
      const ya = lineas.find((x) => x.clave === clave);
      if (ya) { ya.cant = Math.min(ya.cant + cant, K.datos.ajustes().config.maxPorLinea); } else lineas.push({ clave, id: p.id, sel, cant });
      usados[p.id] = (usados[p.id] || 0) + cant;
    });
    const ids = new Set(datos.productos().map((p) => p.id));
    favoritos = (K.leer(CLAVES.favoritos, []) || []).filter((id) => typeof id === 'string' && ids.has(id));
    comparar = (K.leer(CLAVES.comparar, []) || []).filter((id) => typeof id === 'string' && ids.has(id)).slice(0, 4);
    cupon = typeof K.leer(CLAVES.cupon, '') === 'string' ? K.leer(CLAVES.cupon, '') : '';
    guardarTodo();
  }
  function guardarTodo() {
    K.guardar(CLAVES.carrito, lineas.map(({ id, sel, cant }) => ({ id, sel, cant })));
    K.guardar(CLAVES.favoritos, favoritos);
    K.guardar(CLAVES.comparar, comparar);
    K.guardar(CLAVES.cupon, cupon);
  }

  const unidadesDe = (id, excepto) => lineas.filter((l) => l.id === id && l.clave !== excepto).reduce((s, l) => s + l.cant, 0);

  const tienda = {
    avisosCarga,
    /* ----- Carrito ----- */
    lineas: () => lineas.map((l) => {
      const p = datos.producto(l.id);
      const unitario = datos.precioUnitario(p, l.sel);
      return { ...l, p, unitario, total: unitario * l.cant, ahorro: p.precioAnterior && p.precioAnterior > p.precio ? (p.precioAnterior - p.precio) * l.cant : 0 };
    }),
    unidades: () => lineas.reduce((s, l) => s + l.cant, 0),
    agregar(id, sel, cant = 1) {
      const p = datos.producto(id);
      if (!p) return { ok: false, msg: 'Este producto ya no está disponible.' };
      const disp = maxPorProducto(p);
      if (disp === 0) return { ok: false, msg: 'Producto agotado en la demostración.' };
      sel = datos.seleccionValida(p, sel || {});
      cant = K.entero(cant);
      if (cant < 1) return { ok: false, msg: 'La cantidad debe ser al menos 1.' };
      const clave = claveLinea(id, sel);
      const linea = lineas.find((l) => l.clave === clave);
      const enCarrito = unidadesDe(id);
      if (enCarrito + cant > disp) {
        const resto = disp - enCarrito;
        return { ok: false, msg: resto > 0 ? `Solo puedes agregar ${resto} unidad${resto === 1 ? '' : 'es'} más de este producto (existencias de demostración).` : 'Ya tienes en el carrito todas las unidades disponibles de este producto.' };
      }
      const max = datos.ajustes().config.maxPorLinea;
      if ((linea ? linea.cant : 0) + cant > max) return { ok: false, msg: `El máximo por producto y opción es ${max} unidades.` };
      if (linea) linea.cant += cant; else lineas.push({ clave, id, sel, cant });
      guardarTodo(); K.emitir('carrito');
      return { ok: true, msg: `Agregaste ${cant} × ${datos.nombreCompleto(p)} al carrito.` };
    },
    cambiar(clave, cant) {
      const l = lineas.find((x) => x.clave === clave);
      if (!l) return { ok: false, msg: '' };
      const p = datos.producto(l.id);
      cant = K.entero(cant);
      if (cant < 1) return tienda.quitar(clave);
      const max = Math.min(datos.ajustes().config.maxPorLinea, maxPorProducto(p) - unidadesDe(l.id, clave));
      if (cant > max) { l.cant = Math.max(1, max); guardarTodo(); K.emitir('carrito'); return { ok: false, msg: `Máximo ${Math.max(1, max)} unidades disponibles para esta opción.` }; }
      l.cant = cant; guardarTodo(); K.emitir('carrito');
      return { ok: true, msg: '' };
    },
    quitar(clave) {
      const l = lineas.find((x) => x.clave === clave);
      lineas = lineas.filter((x) => x.clave !== clave);
      guardarTodo(); K.emitir('carrito');
      return { ok: true, msg: l ? `Quitaste ${datos.nombreCompleto(datos.producto(l.id))} del carrito.` : '' };
    },
    vaciar() { lineas = []; cupon = ''; guardarTodo(); K.emitir('carrito'); },
    maximoPara(id, clave) { const p = datos.producto(id); return p ? Math.min(datos.ajustes().config.maxPorLinea, maxPorProducto(p) - unidadesDe(id, clave)) : 0; },

    /* ----- Cupón demostrativo ----- */
    cupon: () => cupon,
    aplicarCupon(codigo) {
      const c = datos.ajustes().config.cupones.find((x) => x.codigo.toUpperCase() === String(codigo).trim().toUpperCase());
      if (!c) return { ok: false, msg: 'Ese cupón no existe en la demostración.' };
      cupon = c.codigo; guardarTodo(); K.emitir('carrito');
      const t = tienda.totales();
      return t.cuponAplica ? { ok: true, msg: `Cupón ${c.codigo} aplicado: ${c.descripcion}.` } : { ok: true, msg: `Cupón ${c.codigo} guardado. ${t.cuponMotivo}` };
    },
    quitarCupon() { cupon = ''; guardarTodo(); K.emitir('carrito'); },

    /* ----- Totales (enteros) ----- */
    totales(metodoId = 'estandar') {
      const cfg = datos.ajustes().config;
      const ls = tienda.lineas();
      const subtotal = ls.reduce((s, l) => s + l.total, 0);
      const ahorro = ls.reduce((s, l) => s + l.ahorro, 0);
      let descuento = 0, cuponAplica = false, cuponMotivo = '';
      const c = cupon && cfg.cupones.find((x) => x.codigo === cupon);
      if (c) {
        if (subtotal < c.minimo) cuponMotivo = `Aplica en compras desde ${K.pesos(c.minimo)}.`;
        else {
          descuento = c.tipo === 'porcentaje' ? K.porcentaje(subtotal, c.valor) : K.entero(c.valor);
          if (c.tope) descuento = Math.min(descuento, c.tope);
          descuento = Math.min(descuento, subtotal);
          cuponAplica = true;
        }
      }
      const base = subtotal - descuento;
      const metodo = cfg.metodosEntrega.find((m) => m.id === metodoId) || cfg.metodosEntrega[0];
      const gratis = !!metodo.gratisConUmbral && base >= cfg.envioGratisDesde;
      const envio = ls.length === 0 ? 0 : gratis ? 0 : K.entero(metodo.costo);
      return { subtotal, ahorro, descuento, cupon: c || null, cuponAplica, cuponMotivo, metodo, envio, envioGratis: gratis, faltaGratis: Math.max(0, cfg.envioGratisDesde - base), total: base + envio, unidades: tienda.unidades() };
    },

    /* ----- Favoritos ----- */
    favoritos: () => favoritos.map((id) => datos.producto(id)).filter(Boolean),
    esFavorito: (id) => favoritos.includes(id),
    alternarFavorito(id) {
      const p = datos.producto(id);
      if (!p) return false;
      const ahora = !favoritos.includes(id);
      favoritos = ahora ? [...favoritos, id] : favoritos.filter((x) => x !== id);
      guardarTodo(); K.emitir('favoritos');
      return ahora;
    },

    /* ----- Comparador (máximo 4) ----- */
    MAX_COMPARAR: 4,
    comparados: () => comparar.map((id) => datos.producto(id)).filter(Boolean),
    enComparacion: (id) => comparar.includes(id),
    alternarComparar(id) {
      if (comparar.includes(id)) { comparar = comparar.filter((x) => x !== id); guardarTodo(); K.emitir('comparar'); return { ok: true, dentro: false, msg: 'Producto quitado de la comparación.' }; }
      if (comparar.length >= 4) return { ok: false, dentro: false, msg: 'Puedes comparar hasta 4 productos. Quita uno para agregar otro.' };
      if (!datos.producto(id)) return { ok: false, dentro: false, msg: 'Producto no disponible.' };
      comparar = [...comparar, id]; guardarTodo(); K.emitir('comparar');
      return { ok: true, dentro: true, msg: `Agregado a la comparación (${comparar.length} de 4).` };
    },
    limpiarComparar() { comparar = []; guardarTodo(); K.emitir('comparar'); },

    /* ----- Pedidos de DEMOSTRACIÓN (solo este navegador) ----- */
    pedidos: () => {
      const l = K.leer(CLAVES.pedidos, null);
      return Array.isArray(l) ? l : ejemplos();
    },
    guardarPedidos: (lista) => K.guardar(CLAVES.pedidos, lista),
    registrarDemo(pedido) {
      const lista = tienda.pedidos();
      const ultimo = lista.reduce((m, x) => Math.max(m, K.entero(String(x.numero).replace(/\D/g, ''))), 1000);
      const p = { ...pedido, numero: `DEMO-${ultimo + 1}`, fecha: new Date().toISOString(), estado: 'nuevo', ejemplo: false };
      tienda.guardarPedidos([p, ...lista]);
      return p;
    },
    borrarDatosLocales() {
      [CLAVES.carrito, CLAVES.favoritos, CLAVES.comparar, CLAVES.cupon].forEach(K.borrar);
      tienda.guardarPedidos(tienda.pedidos().filter((x) => x.ejemplo));
      lineas = []; favoritos = []; comparar = []; cupon = '';
      K.emitir('carrito'); K.emitir('favoritos'); K.emitir('comparar');
    },
    recargar() { cargar(); K.emitir('carrito'); K.emitir('favoritos'); K.emitir('comparar'); }
  };
  K.tienda = tienda;

  // Pedidos de ejemplo para que el panel de demostración no aparezca vacío (marcados como «Ejemplo»).
  function ejemplos() {
    const dias = (n) => new Date(Date.now() - n * 86400000).toISOString();
    const linea = (id, cant, sel) => {
      const p = datos.productosTodos().find((x) => x.id === id);
      if (!p) return null;
      const s = datos.seleccionValida(p, sel);
      return { id, nombre: datos.nombreCompleto(p), opciones: datos.textoSeleccion(p, s), cantidad: cant, unitario: datos.precioUnitario(p, s) };
    };
    const armar = (numero, fecha, estado, cliente, ciudad, dep, items, metodo) => {
      const its = items.filter(Boolean);
      const subtotal = its.reduce((s, i) => s + i.unitario * i.cantidad, 0);
      const m = K.config.config.metodosEntrega.find((x) => x.id === metodo);
      const envio = m.gratisConUmbral && subtotal >= K.config.config.envioGratisDesde ? 0 : m.costo;
      return { numero, fecha, estado, ejemplo: true, cliente, entrega: { departamento: dep, ciudad, direccion: 'Dirección de ejemplo', complemento: '', metodo: m.nombre }, items: its, subtotal, descuento: 0, envio, total: subtotal + envio };
    };
    const lista = [
      armar('EJ-0005', dias(0.2), 'nuevo', { nombre: 'Laura', apellidos: 'Ejemplo Ruiz', correo: 'laura@ejemplo.com', telefono: '3000000001' }, 'Medellín', 'Antioquia', [linea('KT-AU02', 1, { color: 'Blanco' }), linea('KT-AC01', 1)], 'estandar'),
      armar('EJ-0004', dias(1), 'preparando', { nombre: 'Andrés', apellidos: 'Muestra Gómez', correo: 'andres@ejemplo.com', telefono: '3000000002' }, 'Bogotá', 'Bogotá D. C.', [linea('KT-PC01', 1, { ram: '16 GB', color: 'Plata' })], 'express'),
      armar('EJ-0003', dias(2), 'enviado', { nombre: 'Camila', apellidos: 'Prueba Díaz', correo: 'camila@ejemplo.com', telefono: '3000000003' }, 'Cali', 'Valle del Cauca', [linea('KT-SP04', 2, { color: 'Turquesa' })], 'estandar'),
      armar('EJ-0002', dias(4), 'entregado', { nombre: 'Julián', apellidos: 'Demo Pérez', correo: 'julian@ejemplo.com', telefono: '3000000004' }, 'Barranquilla', 'Atlántico', [linea('KT-MP01', 1), linea('KT-MP05', 1, { color: 'Negro' })], 'estandar'),
      armar('EJ-0001', dias(6), 'cancelado', { nombre: 'Sara', apellidos: 'Ficticia León', correo: 'sara@ejemplo.com', telefono: '3000000005' }, 'Medellín', 'Antioquia', [linea('KT-SH03', 1)], 'recoger')
    ];
    K.guardar(CLAVES.pedidos, lista);
    return lista;
  }

  cargar();

  // Mantiene las pestañas sincronizadas (carrito, favoritos, comparador y cambios del panel).
  window.addEventListener('storage', (e) => {
    if (e.key === CLAVES.admin) { const c = K.leer(CLAVES.admin, null); cambios = c && c.version === K.config.version ? c : null; K.emitir('datos'); }
    if ([CLAVES.carrito, CLAVES.favoritos, CLAVES.comparar, CLAVES.cupon].includes(e.key)) tienda.recargar();
    if (e.key === CLAVES.pedidos) K.emitir('pedidos');
  });
})();
