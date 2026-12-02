/* =====================================================================
   ECOM-001 · PANEL DEL VENDEDOR
   Pedidos (estado, pagado, notas, WhatsApp, imprimir, CSV), productos
   (crear, editar, precio, unidades, ocultar, foto) y datos de la tienda.
   Los datos salen de js/fuente.js: modo demostración (este navegador)
   o Supabase. No hace falta editar este archivo.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.Brava;
  const F = B.fuente;
  const T = TIENDA;
  const { el } = B;
  const $ = (id) => document.getElementById(id);
  const demo = F.modo === 'demo';

  let pedidos = [];
  let productos = [];
  let editando = null;          // id del producto abierto en el editor (null = nuevo)
  let fotoActual = '';

  const TIPOS = ['camiseta', 'oversize', 'hoodie', 'buzo', 'cargo', 'jogger', 'jean', 'bomber', 'chaqueta-jean', 'cortavientos', 'gorra', 'gorro', 'bolso', 'rinonera', 'medias'];
  const ESTAMPADOS = ['grafico', 'franja', 'numero', 'logo', 'liso'];
  const ETIQUETAS = [['nuevo', 'Nuevo'], ['mas-vendido', 'Más vendido'], ['edicion-limitada', 'Edición limitada']];
  const DISPONIBILIDAD = [['disponible', 'Disponible'], ['pocas', 'Pocas unidades'], ['agotado', 'Agotado']];
  const nombreEstado = (id) => (F.ESTADOS.find((e) => e.id === id) || { nombre: id }).nombre;
  const fecha = (iso) => new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const error = (e) => B.aviso(e.message || String(e), 'error');

  /* =================== SESIÓN =================== */
  async function iniciar() {
    $('adm-modo').textContent = demo ? 'Modo demostración' : 'Conectado';
    $('adm-modo').classList.toggle('adm-modo--real', !demo);
    document.querySelectorAll('[data-logo]').forEach((a) => {
      const L = T.marca.logo;
      if (L.imagen) a.replaceChildren(el('img', { src: L.imagen, alt: T.marca.nombre, class: 'logo__img' }));
      else a.replaceChildren(L.texto, el('span', { class: 'logo__punto', text: '.' }), L.sufijo ? el('small', { text: L.sufijo }) : null);
    });
    if (demo) {
      $('entrar-demo').hidden = false;
      $('demo-correo').textContent = T.config.panelDemo.correo;
      $('demo-clave').textContent = T.config.panelDemo.clave;
      $('ped-borrar').hidden = false;
      $('tienda-restaurar').hidden = false;
    }
    $('form-entrar').addEventListener('submit', entrar);
    $('adm-salir').addEventListener('click', async () => { await F.salir(); location.reload(); });
    let s = null;
    try { s = await F.sesion(); } catch (e) { $('entrar-error').textContent = e.message; }
    if (s) mostrarPanel(); else { $('vista-entrar').hidden = false; $('entrar-correo').focus(); }
  }

  async function entrar(e) {
    e.preventDefault();
    const correo = $('entrar-correo').value;
    const clave = $('entrar-clave').value;
    $('entrar-error').textContent = '';
    if (!correo.trim() || !clave) { $('entrar-error').textContent = 'Escribe el correo y la contraseña.'; return; }
    $('entrar-boton').disabled = true;
    try {
      await F.entrar(correo, clave);
      $('form-entrar').reset();
      mostrarPanel();
    } catch (err) {
      $('entrar-error').textContent = err.message;
      $('entrar-clave').focus();
    } finally { $('entrar-boton').disabled = false; }
  }

  function mostrarPanel() {
    $('vista-entrar').hidden = true;
    $('vista-panel').hidden = false;
    $('adm-salir').hidden = false;
    prepararPestanas();
    prepararPedidos();
    prepararProductos();
    prepararTienda();
    cargarPedidos();
    cargarProductos();
  }

  /* =================== PESTAÑAS =================== */
  function prepararPestanas() {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const activar = (t, foco) => {
      tabs.forEach((x) => {
        const sel = x === t;
        x.setAttribute('aria-selected', String(sel));
        x.tabIndex = sel ? 0 : -1;
        $(x.getAttribute('aria-controls')).hidden = !sel;
      });
      if (foco) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activar(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') activar(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') activar(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
  }

  /* =================== PEDIDOS =================== */
  function prepararPedidos() {
    $('ped-filtro').append(...F.ESTADOS.map((e) => el('option', { value: e.id }, e.nombre)));
    $('ped-filtro').addEventListener('change', pintarPedidos);
    $('ped-buscar').addEventListener('input', pintarPedidos);
    $('ped-actualizar').addEventListener('click', () => cargarPedidos(true));
    $('ped-csv').addEventListener('click', descargarCSV);
    let confirmar = false;
    $('ped-borrar').addEventListener('click', async () => {
      if (!confirmar) { confirmar = true; $('ped-borrar').textContent = '¿Seguro? Pulsa de nuevo para borrarlos'; return; }
      confirmar = false; $('ped-borrar').textContent = 'Borrar pedidos de prueba';
      try { await F.borrarPedidos(); await cargarPedidos(); B.aviso('Se borraron los pedidos de prueba.', 'info'); } catch (e) { error(e); }
    });
    // Demostración: un pedido hecho en otra pestaña aparece solo.
    window.addEventListener('storage', (e) => { if (e.key === 'brava-demo-pedidos') cargarPedidos(); });
    // Conectado: revisa pedidos nuevos cada minuto mientras el panel está visible.
    if (!demo) setInterval(() => { if (!document.hidden) cargarPedidos(); }, 60000);
  }

  async function cargarPedidos(avisar) {
    try {
      pedidos = await F.pedidos();
      pintarPedidos();
      if (avisar) B.aviso('Pedidos actualizados.', 'info');
    } catch (e) { error(e); }
  }

  function pintarResumen() {
    const activos = pedidos.filter((p) => p.estado !== 'cancelado');
    const nuevos = pedidos.filter((p) => p.estado === 'nuevo').length;
    const porCobrar = activos.filter((p) => !p.pagado);
    const cobrado = activos.filter((p) => p.pagado).reduce((s, p) => s + p.total, 0);
    const tarjeta = (valor, texto) => el('li', { class: 'adm-dato' }, el('strong', { text: valor }), el('span', { text: texto }));
    $('ped-resumen').replaceChildren(
      tarjeta(nuevos, 'pedidos nuevos'),
      tarjeta(activos.filter((p) => p.estado === 'en_preparacion').length, 'en preparación'),
      tarjeta(B.cop(porCobrar.reduce((s, p) => s + p.total, 0)), `por cobrar (${porCobrar.length})`),
      tarjeta(B.cop(cobrado), 'marcado como pagado'));
    $('burbuja-nuevos').hidden = nuevos === 0;
    $('burbuja-nuevos').textContent = nuevos;
  }

  function pintarPedidos() {
    pintarResumen();
    const filtro = $('ped-filtro').value;
    const q = $('ped-buscar').value.trim().toLowerCase();
    const lista = pedidos.filter((p) => (filtro === 'todos' || p.estado === filtro)
      && (!q || [p.id, p.cliente.nombre, p.cliente.telefono, p.cliente.correo].join(' ').toLowerCase().includes(q)));
    $('ped-lista').replaceChildren(...lista.map(tarjetaPedido));
    $('ped-vacio').hidden = lista.length > 0;
    $('ped-vacio-texto').textContent = pedidos.length
      ? 'Ningún pedido coincide con el filtro.'
      : demo ? 'Haz una compra de prueba en la tienda (en este mismo navegador) y aparecerá aquí.' : 'Cuando un cliente confirme una compra, aparecerá aquí.';
  }

  function enlaceWhatsApp(p) {
    let tel = String(p.cliente.telefono || '').replace(/\D/g, '');
    if (tel.length === 10 && tel[0] === '3') tel = `57${tel}`;
    const texto = `Hola ${p.cliente.nombre.split(/\s+/)[0]}, te escribimos de ${T.marca.nombre} sobre tu pedido #${p.id} (${B.cop(p.total)}). Estado: ${nombreEstado(p.estado)}.`;
    return `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
  }

  function tarjetaPedido(p) {
    const guardar = async (cambios, texto) => {
      try { await F.actualizarPedido(p.id, cambios); Object.assign(p, cambios); pintarResumen(); B.aviso(texto); }
      catch (e) { error(e); cargarPedidos(); }
    };
    const estado = el('select', { 'aria-label': `Estado del pedido ${p.id}`, onchange: (e) => {
      guardar({ estado: e.target.value }, `Pedido #${p.id}: ${nombreEstado(e.target.value)}.`);
      art.dataset.estado = e.target.value;
    } }, ...F.ESTADOS.map((x) => el('option', { value: x.id, selected: x.id === p.estado }, x.nombre)));
    const pagado = el('input', { type: 'checkbox', checked: p.pagado, onchange: (e) => guardar({ pagado: e.target.checked }, e.target.checked ? `Pedido #${p.id} marcado como pagado.` : `Pedido #${p.id} marcado como no pagado.`) });
    const nota = el('textarea', { rows: '2', 'aria-label': `Nota interna del pedido ${p.id}`, placeholder: 'Nota interna (el cliente no la ve)' });
    nota.value = p.nota_interna || '';
    const e = p.entrega || {};
    const destino = e.id === 'recoger' ? 'Recoge en la tienda' : [e.direccion, e.ciudad, e.departamento].filter(Boolean).join(', ');
    const art = el('li', { class: 'adm-pedido', 'data-estado': p.estado },
      el('details', { open: p.estado === 'nuevo' },
        el('summary', { class: 'adm-pedido__cabeza' },
          el('strong', { class: 'adm-pedido__num', text: `#${p.id}` }),
          el('span', { text: p.cliente.nombre }),
          el('span', { class: 'adm-suave', text: fecha(p.creado_en) }),
          el('span', { class: `adm-estado adm-estado--${p.estado}`, text: nombreEstado(p.estado) }),
          el('span', { class: `adm-pago${p.pagado ? ' adm-pago--si' : ''}`, text: p.pagado ? 'Pagado' : 'Sin pagar' }),
          el('strong', { class: 'adm-pedido__total', text: B.cop(p.total) })),
        el('div', { class: 'adm-pedido__cuerpo' },
          el('div', { class: 'adm-pedido__col' },
            el('h3', { text: 'Cliente' }),
            el('p', {}, p.cliente.nombre),
            el('p', {}, el('a', { href: `tel:${p.cliente.telefono}` }, p.cliente.telefono)),
            el('p', {}, el('a', { href: `mailto:${p.cliente.correo}` }, p.cliente.correo)),
            el('h3', { text: 'Entrega' }),
            el('p', { text: `${e.nombre || ''}${destino ? ` · ${destino}` : ''}` }),
            el('h3', { text: 'Pago acordado' }),
            el('p', { text: (p.pago && p.pago.nombre) || p.metodo_pago || '' })),
          el('div', { class: 'adm-pedido__col' },
            el('h3', { text: 'Prendas' }),
            el('ul', { class: 'adm-items' }, ...(p.items || []).map((i) => el('li', {},
              el('span', { text: `${i.cantidad} × ${i.nombre}` }),
              el('small', { text: `${i.colorNombre || i.color} · Talla ${i.talla}` }),
              el('span', { text: B.cop(i.precio * i.cantidad) })))),
            el('dl', { class: 'totales' },
              el('div', {}, el('dt', { text: 'Subtotal' }), el('dd', { text: B.cop(p.subtotal) })),
              el('div', {}, el('dt', { text: 'Envío' }), el('dd', { text: p.envio ? B.cop(p.envio) : 'Gratis' })),
              el('div', { class: 'totales__total' }, el('dt', { text: 'Total' }), el('dd', { text: B.cop(p.total) })))),
          el('div', { class: 'adm-pedido__acciones' },
            el('label', { class: 'adm-control' }, el('span', { text: 'Estado' }), estado),
            el('label', { class: 'adm-check' }, pagado, el('span', { text: 'Pagado' })),
            nota,
            el('div', { class: 'adm-fila' },
              el('button', { type: 'button', class: 'enlace-accion', onclick: () => guardar({ nota_interna: nota.value.trim().slice(0, 500) }, 'Nota guardada.') }, 'Guardar nota'),
              el('a', { class: 'boton boton--lima boton--pequeno', href: enlaceWhatsApp(p), target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp al cliente'),
              el('button', { type: 'button', class: 'boton boton--contorno boton--pequeno', onclick: () => imprimir(art) }, 'Imprimir'))))));
    return art;
  }

  function imprimir(art) {
    art.querySelector('details').open = true;
    art.classList.add('imprimir');
    document.body.classList.add('imprimiendo');
    window.print();
    art.classList.remove('imprimir');
    document.body.classList.remove('imprimiendo');
  }

  function descargarCSV() {
    if (!pedidos.length) { B.aviso('No hay pedidos para descargar.', 'info'); return; }
    const celda = (v) => {
      let t = String(v == null ? '' : v);
      if (/^[=+\-@]/.test(t)) t = `'${t}`;          // evita fórmulas al abrir en Excel
      return `"${t.replace(/"/g, '""')}"`;
    };
    const filas = [['Pedido', 'Fecha', 'Estado', 'Pagado', 'Cliente', 'Celular', 'Correo', 'Entrega', 'Dirección', 'Ciudad', 'Departamento', 'Pago', 'Prendas', 'Subtotal', 'Envío', 'Total', 'Nota interna']];
    pedidos.forEach((p) => {
      const e = p.entrega || {};
      filas.push([p.id, new Date(p.creado_en).toLocaleString('es-CO'), nombreEstado(p.estado), p.pagado ? 'Sí' : 'No', p.cliente.nombre, p.cliente.telefono, p.cliente.correo,
        e.nombre, e.direccion, e.ciudad, e.departamento, (p.pago && p.pago.nombre) || '',
        (p.items || []).map((i) => `${i.cantidad} x ${i.nombre} (${i.colorNombre || i.color}, ${i.talla})`).join(' | '),
        p.subtotal, p.envio, p.total, p.nota_interna]);
    });
    const csv = '﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
    const a = el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: `pedidos-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.append(a); a.click(); a.remove();
  }

  /* =================== PRODUCTOS =================== */
  function prepararProductos() {
    $('prod-ayuda').textContent = demo
      ? 'Modo demostración: los cambios se guardan en este navegador. Recarga la tienda para verlos.'
      : 'Los cambios se guardan en Supabase y los ven todos los clientes al recargar la tienda.';
    $('prod-buscar').addEventListener('input', pintarProductos);
    $('prod-nuevo').addEventListener('click', () => abrirEditor(null));
    $('form-producto').addEventListener('submit', guardarProducto);
    $('form-producto').addEventListener('input', vistaPrevia);
    $('form-producto').addEventListener('change', vistaPrevia);
    const dlg = $('dlg-producto');
    dlg.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('close', () => document.body.classList.remove('sin-scroll'));
    let confirmar = false;
    $('prod-eliminar').addEventListener('click', async () => {
      if (!confirmar) { confirmar = true; $('prod-eliminar').textContent = '¿Seguro? Pulsa de nuevo para eliminar'; return; }
      confirmar = false;
      try { await F.eliminarProducto(editando); dlg.close(); B.aviso('Producto eliminado.', 'info'); cargarProductos(); } catch (e) { error(e); }
    });
    dlg.addEventListener('close', () => { confirmar = false; $('prod-eliminar').textContent = 'Eliminar producto'; });
  }

  async function cargarProductos() {
    try { productos = await F.productosTodos(); pintarProductos(); } catch (e) { error(e); }
  }

  function pintarProductos() {
    const q = $('prod-buscar').value.trim().toLowerCase();
    const lista = productos.filter((p) => !q || [p.id, p.nombre, p.categoria].join(' ').toLowerCase().includes(q));
    $('prod-lista').replaceChildren(...lista.map((p) => {
      const oculto = p.visible === false;
      const disp = p.existencias === 0 ? 'Agotado (0 unidades)' : `${(DISPONIBILIDAD.find((d) => d[0] === p.disponibilidad) || ['', p.disponibilidad])[1]}${p.existencias != null ? ` · ${p.existencias} u.` : ''}`;
      return el('li', { class: `adm-producto${oculto ? ' adm-producto--oculto' : ''}` },
        el('span', { class: 'adm-producto__img', html: B.ilustracion(p, p.colores[0]) }),
        el('span', { class: 'adm-producto__info' },
          el('strong', { text: p.nombre }),
          el('small', { text: `${p.id} · ${(B.categoria(p.categoria) || { nombre: p.categoria }).nombre}` }),
          el('small', { text: disp })),
        el('span', { class: 'adm-producto__precio', text: B.cop(p.precio) }),
        el('button', { type: 'button', class: 'adm-interruptor', 'aria-pressed': String(!oculto), 'aria-label': `${p.nombre} visible en la tienda`,
          onclick: async () => {
            try { await F.guardarProducto({ ...p, visible: oculto }, p.id); B.aviso(oculto ? `${p.nombre} ahora se ve en la tienda.` : `${p.nombre} quedó oculto.`, 'info'); cargarProductos(); }
            catch (e) { error(e); }
          } }, oculto ? 'Oculto' : 'Visible'),
        el('button', { type: 'button', class: 'boton boton--contorno boton--pequeno', onclick: () => abrirEditor(p) }, 'Editar'));
    }));
  }

  /* ----- Editor ----- */
  const campo = (etiqueta, control, ayuda) => el('div', { class: 'campo' }, el('label', { for: control.id, text: etiqueta }), control, ayuda ? el('small', { class: 'adm-suave', text: ayuda }) : null);
  const entrada = (id, tipo, valor, extra = {}) => { const i = el('input', { id, type: tipo, ...extra }); i.value = valor == null ? '' : valor; return i; };
  const selector = (id, opciones, valor) => el('select', { id }, ...opciones.map(([v, t]) => el('option', { value: v, selected: v === valor }, t)));
  const grupo = (titulo, nombre, opciones, marcados, clase) => el('fieldset', { class: 'adm-grupo' }, el('legend', { text: titulo }),
    el('div', { class: clase || 'adm-opciones' }, ...opciones.map(([v, t, estilo]) => el('label', { class: 'adm-opcion', style: estilo || null },
      el('input', { type: 'checkbox', name: nombre, value: v, checked: marcados.includes(v) }), el('span', { text: t })))));

  function siguienteId() {
    const n = productos.reduce((m, p) => { const x = /^BRV-(\d+)$/.exec(p.id); return x ? Math.max(m, Number(x[1])) : m; }, 0) + 1;
    return `BRV-${String(n).padStart(3, '0')}`;
  }

  function abrirEditor(p) {
    editando = p ? p.id : null;
    const d = p || { id: siguienteId(), nombre: '', descripcion: '', tipo: 'camiseta', estampado: 'liso', categoria: T.categorias[0].id, coleccion: T.colecciones[0].id,
      precio: '', precioAnterior: null, tallas: [], colores: [], lanzamiento: new Date().toISOString().slice(0, 10), disponibilidad: 'disponible',
      etiquetas: ['nuevo'], relevancia: productos.length + 1, visible: true, existencias: null, imagen: '' };
    fotoActual = d.imagen || '';
    $('prod-titulo').textContent = p ? `Editar ${p.nombre}` : 'Nuevo producto';
    $('prod-eliminar').hidden = !p;
    $('prod-error').textContent = '';
    const tallas = [...new Set([...T.ordenTallas, ...productos.flatMap((x) => x.tallas), ...d.tallas])];
    const foto = el('input', { id: 'pf-foto', type: 'file', accept: 'image/jpeg,image/png,image/webp' });
    foto.addEventListener('change', async () => {
      if (!foto.files[0]) return;
      try { fotoActual = await F.subirImagen(foto.files[0]); vistaPrevia(); B.aviso('Foto cargada. Guarda el producto para conservarla.', 'info'); }
      catch (e) { error(e); foto.value = ''; }
    });
    $('prod-campos').replaceChildren(
      el('div', { class: 'campo-doble' },
        campo('Nombre', entrada('pf-nombre', 'text', d.nombre, { maxlength: '80', required: true })),
        campo('Referencia', entrada('pf-id', 'text', d.id, { maxlength: '20' }), 'Única. Ej.: BRV-021')),
      campo('Descripción', (() => { const t = el('textarea', { id: 'pf-descripcion', rows: '3', maxlength: '400' }); t.value = d.descripcion || ''; return t; })()),
      el('div', { class: 'campo-doble' },
        campo('Precio (COP)', entrada('pf-precio', 'number', d.precio, { min: '1', step: '100', inputmode: 'numeric' })),
        campo('Precio anterior', entrada('pf-anterior', 'number', d.precioAnterior, { min: '1', step: '100', inputmode: 'numeric' }), 'Opcional: si lo llenas, se muestra el descuento.')),
      el('div', { class: 'campo-doble' },
        campo('Categoría', selector('pf-categoria', T.categorias.map((c) => [c.id, c.nombre]), d.categoria)),
        campo('Colección', selector('pf-coleccion', T.colecciones.map((c) => [c.id, c.nombre]), d.coleccion))),
      el('div', { class: 'campo-doble' },
        campo('Disponibilidad', selector('pf-disponibilidad', DISPONIBILIDAD, d.disponibilidad)),
        campo('Unidades disponibles', entrada('pf-existencias', 'number', d.existencias, { min: '0', step: '1', inputmode: 'numeric' }), 'Vacío = sin límite. En 0 sale agotado solo.')),
      grupo('Tallas', 'pf-talla', tallas.map((t) => [t, t]), d.tallas, 'adm-opciones adm-opciones--pastillas'),
      campo('Otra talla', entrada('pf-talla-extra', 'text', '', { maxlength: '12', placeholder: 'Ej.: 36' }), 'Escríbela y guarda: se agrega a la lista.'),
      grupo('Colores', 'pf-color', Object.entries(T.colores).map(([k, c]) => [k, c.nombre, `--c:${c.hex}`]), d.colores, 'adm-opciones adm-opciones--colores'),
      el('div', { class: 'campo-doble' },
        campo('Dibujo de la prenda', selector('pf-tipo', TIPOS.map((t) => [t, t]), d.tipo)),
        campo('Estampado', selector('pf-estampado', ESTAMPADOS.map((t) => [t, t]), d.estampado))),
      el('div', { class: 'campo' }, el('label', { for: 'pf-foto', text: 'Foto (opcional)' }), foto,
        el('button', { type: 'button', class: 'enlace-accion', onclick: () => { fotoActual = ''; foto.value = ''; vistaPrevia(); } }, 'Quitar foto y usar el dibujo'),
        el('small', { class: 'adm-suave', text: demo ? 'En demostración la foto se reduce y se guarda en este navegador.' : 'Se sube a Supabase Storage (máximo 3 MB).' })),
      grupo('Etiquetas', 'pf-etiqueta', ETIQUETAS, d.etiquetas || []),
      el('div', { class: 'campo-doble' },
        campo('Fecha de lanzamiento', entrada('pf-lanzamiento', 'date', d.lanzamiento)),
        campo('Orden en «Relevancia»', entrada('pf-relevancia', 'number', d.relevancia, { min: '1', step: '1' }), '1 = aparece primero.')),
      el('label', { class: 'adm-check' }, el('input', { type: 'checkbox', id: 'pf-visible', checked: d.visible !== false }), el('span', { text: 'Visible en la tienda' })));
    vistaPrevia();
    $('dlg-producto').showModal();
    document.body.classList.add('sin-scroll');
    $('pf-nombre').focus();
  }

  function leerEditor() {
    const num = (id) => { const v = $(id).value.trim(); return v === '' ? null : Number(v); };
    const marcados = (n) => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);
    const tallas = marcados('pf-talla');
    const extra = $('pf-talla-extra').value.trim();
    if (extra && !tallas.includes(extra)) tallas.push(extra);
    const anterior = productos.find((x) => x.id === editando) || {};
    return {
      ...anterior,
      id: $('pf-id').value.trim().toUpperCase(),
      nombre: $('pf-nombre').value.trim(),
      descripcion: $('pf-descripcion').value.trim(),
      tipo: $('pf-tipo').value,
      estampado: $('pf-estampado').value,
      categoria: $('pf-categoria').value,
      coleccion: $('pf-coleccion').value,
      precio: num('pf-precio'),
      precioAnterior: num('pf-anterior'),
      tallas,
      colores: marcados('pf-color'),
      lanzamiento: $('pf-lanzamiento').value || new Date().toISOString().slice(0, 10),
      disponibilidad: $('pf-disponibilidad').value,
      etiquetas: marcados('pf-etiqueta'),
      relevancia: num('pf-relevancia') || 99,
      visible: $('pf-visible').checked,
      existencias: num('pf-existencias'),
      imagen: fotoActual
    };
  }

  function vistaPrevia() {
    const p = leerEditor();
    const muestra = { ...p, nombre: p.nombre || 'Nuevo producto', colores: p.colores.length ? p.colores : ['marfil'] };
    $('prod-vista').style.setProperty('--tono', (B.coleccion(p.coleccion) || {}).tono || '#E8E2D9');
    $('prod-vista').innerHTML = B.ilustracion(muestra, muestra.colores[0]);
  }

  async function guardarProducto(e) {
    e.preventDefault();
    const p = leerEditor();
    $('prod-error').textContent = '';
    try {
      await F.guardarProducto(p, editando);
      $('dlg-producto').close();
      B.aviso(`${p.nombre} se guardó.`);
      cargarProductos();
    } catch (err) {
      $('prod-error').textContent = err.message;
      $('prod-error').scrollIntoView({ block: 'nearest' });
    }
  }

  /* =================== DATOS DE LA TIENDA =================== */
  function prepararTienda() {
    const a = F.ajustesActuales();
    const t = (ruta, etiqueta, valor, tipo = 'text', ayuda, extra = {}) => campo(etiqueta, entrada(`aj-${ruta.replace(/\./g, '-')}`, tipo, valor, { 'data-ruta': ruta, 'data-tipo': tipo, ...extra }), ayuda);
    const seccion = (titulo, ...hijos) => el('fieldset', { class: 'adm-bloque' }, el('legend', { text: titulo }), ...hijos);
    const M = a.marca; const C = a.config;
    $('tienda-campos').replaceChildren(
      seccion('Marca',
        el('div', { class: 'campo-doble' }, t('marca.nombre', 'Nombre de la tienda', M.nombre), t('marca.eslogan', 'Eslogan', M.eslogan)),
        el('div', { class: 'campo-doble' }, t('marca.logo.texto', 'Logo: texto', M.logo.texto), t('marca.logo.sufijo', 'Logo: texto pequeño', M.logo.sufijo)),
        t('marca.logo.imagen', 'Logo: imagen (opcional)', M.logo.imagen, 'text', 'Ruta de un archivo del sitio, ej. assets/logo.svg. Vacío = logo de texto.')),
      seccion('Mensajes de la portada',
        ...M.franja.map((f, i) => t(`marca.franja.${i}`, `Franja superior ${i + 1}`, f, 'text', i === 0 ? 'Puedes usar {envioGratis} y {diasCambio}.' : '')),
        t('marca.hero.antetitulo', 'Portada: texto pequeño', M.hero.antetitulo),
        t('marca.hero.texto', 'Portada: párrafo', M.hero.texto)),
      seccion('Contacto',
        el('div', { class: 'campo-doble' }, t('marca.contacto.correo', 'Correo', M.contacto.correo, 'email'), t('marca.contacto.whatsapp', 'WhatsApp (como se muestra)', M.contacto.whatsapp)),
        el('div', { class: 'campo-doble' }, t('marca.contacto.whatsappEnlace', 'WhatsApp para enlaces', M.contacto.whatsappEnlace, 'text', '57 + celular, sin espacios'), t('marca.contacto.horario', 'Horario', M.contacto.horario)),
        t('marca.contacto.direccion', 'Dirección', M.contacto.direccion)),
      seccion('Datos legales',
        el('div', { class: 'campo-doble' }, t('marca.legal.razonSocial', 'Razón social', M.legal.razonSocial), t('marca.legal.nit', 'NIT', M.legal.nit)),
        t('marca.legal.ciudad', 'Ciudad', M.legal.ciudad)),
      seccion('Envíos y cambios',
        el('div', { class: 'campo-doble' },
          t('config.envioGratisDesde', 'Envío gratis desde (COP)', C.envioGratisDesde, 'number', 'Aplica a los métodos marcados abajo.', { min: '0', step: '1000' }),
          t('config.diasCambio', 'Días para cambios', C.diasCambio, 'number', '', { min: '0', step: '1' })),
        ...C.metodosEntrega.map((m, i) => el('div', { class: 'adm-metodo' },
          el('div', { class: 'campo-doble' }, t(`config.metodosEntrega.${i}.nombre`, 'Método de entrega', m.nombre), t(`config.metodosEntrega.${i}.costo`, 'Costo (COP)', m.costo, 'number', '', { min: '0', step: '500' })),
          t(`config.metodosEntrega.${i}.detalle`, 'Detalle', m.detalle),
          el('label', { class: 'adm-check' }, el('input', { type: 'checkbox', 'data-ruta': `config.metodosEntrega.${i}.gratisConUmbral`, 'data-tipo': 'bool', checked: !!m.gratisConUmbral }), el('span', { text: 'Gratis al superar el monto de envío gratis' }))))),
      seccion('Métodos de pago (solo texto: la tienda no cobra)',
        ...C.metodosPago.map((m, i) => el('div', { class: 'adm-metodo' },
          t(`config.metodosPago.${i}.nombre`, 'Nombre', m.nombre),
          t(`config.metodosPago.${i}.detalle`, 'Instrucciones para el cliente', m.detalle)))));
    $('form-tienda').addEventListener('submit', guardarTienda);
    $('tienda-restaurar').addEventListener('click', async () => {
      try { await F.restaurar(); B.aviso('Se restauraron los valores originales.', 'info'); setTimeout(() => location.reload(), 600); } catch (e) { error(e); }
    });
  }

  function guardarTienda(e) {
    e.preventDefault();
    const a = F.ajustesActuales();
    const errores = [];
    document.querySelectorAll('#form-tienda [data-ruta]').forEach((i) => {
      let v;
      if (i.dataset.tipo === 'bool') v = i.checked;
      else if (i.dataset.tipo === 'number') {
        v = Number(i.value);
        if (i.value.trim() === '' || !Number.isInteger(v) || v < 0) errores.push(`«${i.closest('.campo').querySelector('label').textContent}» debe ser un número entero de 0 en adelante.`);
      } else v = i.value.trim();
      const partes = i.dataset.ruta.split('.');
      let o = a;
      partes.slice(0, -1).forEach((k) => { o = o[k]; });
      o[partes[partes.length - 1]] = v;
    });
    if (!a.marca.nombre) errores.push('Escribe el nombre de la tienda.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.marca.contacto.correo)) errores.push('El correo de contacto no es válido.');
    if (a.marca.contacto.whatsappEnlace && !/^\d{8,15}$/.test(a.marca.contacto.whatsappEnlace)) errores.push('El WhatsApp para enlaces solo lleva números (57 + celular).');
    if (a.marca.logo.imagen && !/^(assets\/[\w./-]+|https:\/\/\S+)$/.test(a.marca.logo.imagen)) errores.push('La imagen del logo debe ser una ruta del sitio (assets/…) o una dirección https.');
    $('tienda-error').textContent = errores.join(' ');
    if (errores.length) return;
    F.guardarAjustes(a)
      .then(() => { F.aplicarAjustes(a); B.aviso(demo ? 'Guardado en este navegador. Recarga la tienda para verlo.' : 'Guardado. Los clientes lo verán al recargar la tienda.'); })
      .catch(error);
  }

  document.addEventListener('DOMContentLoaded', () => F.listo.then(iniciar));
})();
