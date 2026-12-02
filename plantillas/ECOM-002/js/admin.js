/* =====================================================================
   ECOM-002 · Panel administrativo DEMOSTRATIVO
   Sin inicio de sesión: no protege nada y lo dice. Los cambios se guardan
   en localStorage de este navegador (clave kubik-admin) y la tienda los
   lee al cargar. Para producción, ver DOCUMENTACION-INTEGRACIONES.md.
   ===================================================================== */
(() => {
  const K = KUBIK, D = KUBIK.datos, T = KUBIK.tienda;
  const el = K.el, esc = K.esc, $ = K.$, $$ = K.$$;
  const ESTADOS = [['nuevo', 'Nuevo'], ['preparando', 'En preparación'], ['enviado', 'Enviado'], ['entregado', 'Entregado'], ['cancelado', 'Cancelado']];
  const nombreEstado = (e) => (ESTADOS.find((x) => x[0] === e) || [e, e])[1];
  const ICONOS_CAT = ['smartphone', 'laptop', 'tablet', 'headphones', 'gamepad', 'monitor', 'home', 'plug', 'cubo', 'etiqueta'];
  const fechaCorta = (iso) => { try { return new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } };
  const slug = (s) => K.normalizar(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);

  let prods = D.copiaProductos();
  let cats = D.copiaCategorias();
  const recargar = () => { prods = D.copiaProductos(); cats = D.copiaCategorias(); };
  const guardarProductos = () => { if (!D.guardar('productos', prods)) K.avisar('No se pudo guardar: el navegador bloquea el almacenamiento.', { tipo: 'error' }); recargar(); };
  const guardarCategorias = () => { if (!D.guardar('categorias', cats)) K.avisar('No se pudo guardar: el navegador bloquea el almacenamiento.', { tipo: 'error' }); recargar(); };

  /* ---------- Entrada y pestañas ---------- */
  function iniciar() {
    $('#adm-logo').innerHTML = K.logoHTML(D.ajustes().marca);
    $$('[data-icono]').forEach((b) => b.insertAdjacentHTML('afterbegin', K.icono(b.dataset.icono)));
    $$('[data-cerrar]').forEach((b) => { if (!b.textContent.trim()) b.innerHTML = K.icono('cerrar'); });
    let dentro = false;
    try { dentro = sessionStorage.getItem('kubik-admin-demo') === '1'; } catch (e) { /* sin acceso */ }
    const entrar = () => {
      try { sessionStorage.setItem('kubik-admin-demo', '1'); } catch (e) { /* sin acceso */ }
      $('#adm-entrada').hidden = true; $('#adm-app').hidden = false;
      pintarTodo();
      $('#t-resumen').focus();
    };
    $('#adm-entrar').addEventListener('click', entrar);
    if (dentro) { $('#adm-entrada').hidden = true; $('#adm-app').hidden = false; pintarTodo(); }

    const tabs = $$('[role="tab"]');
    const activar = (t, foco = true) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
      if (foco) t.focus();
      pintar(t.getAttribute('aria-controls'));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activar(t));
      t.addEventListener('keydown', (e) => {
        const sig = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (sig) { e.preventDefault(); activar(tabs[(i + sig + tabs.length) % tabs.length]); }
        if (e.key === 'Home') { e.preventDefault(); activar(tabs[0]); }
        if (e.key === 'End') { e.preventDefault(); activar(tabs[tabs.length - 1]); }
      });
    });
    K.on('pedidos', () => { if (!$('#p-pedidos').hidden) pintar('p-pedidos'); if (!$('#p-resumen').hidden) pintar('p-resumen'); });
    K.on('datos', () => { recargar(); pintarTodo(); });
  }
  const pintarTodo = () => ['p-resumen', 'p-productos', 'p-categorias', 'p-pedidos', 'p-config'].forEach((id) => { if (!$('#' + id).hidden) pintar(id); });
  function pintar(id) {
    ({ 'p-resumen': resumen, 'p-productos': productos, 'p-categorias': categorias, 'p-pedidos': pedidos, 'p-config': configuracion })[id]();
  }
  const encabezado = (titulo, texto, ...extra) => el('div', { class: 'adm-encabezado' }, el('div', {}, el('h2', { text: titulo }), texto ? el('p', { class: 'adm-suave', text: texto }) : null), ...extra);
  const confirmarDoble = (boton, texto, accion) => {
    boton.addEventListener('click', () => {
      if (boton.dataset.confirmar !== '1') { boton.dataset.confirmar = '1'; boton.dataset.original = boton.textContent; boton.textContent = texto; setTimeout(() => { if (boton.isConnected) { boton.dataset.confirmar = ''; boton.textContent = boton.dataset.original; } }, 5000); return; }
      accion();
    });
  };

  /* =================== RESUMEN =================== */
  function resumen() {
    const p = $('#p-resumen'); p.innerHTML = '';
    const publicados = D.productos();
    const pocas = D.ajustes().config.pocasUnidades;
    const bajos = prods.filter((x) => x.existencias > 0 && x.existencias <= pocas);
    const agotados = prods.filter((x) => x.existencias <= 0);
    const peds = T.pedidos();
    const validos = peds.filter((x) => x.estado !== 'cancelado');
    const ventas = validos.reduce((s, x) => s + K.entero(x.total), 0);
    p.append(encabezado('Resumen', 'Indicadores demostrativos calculados con los datos guardados en este navegador (incluye 5 pedidos de ejemplo).'));
    const kpis = el('div', { class: 'adm-kpis' });
    [[`${publicados.length}`, 'Productos publicados', `${prods.length - publicados.length} oculto(s) o en categoría oculta`],
      [`${bajos.length + agotados.length}`, 'Alertas de inventario', `${bajos.length} con pocas unidades · ${agotados.length} agotado(s)`],
      [`${peds.length}`, 'Pedidos demo', `${peds.filter((x) => x.estado === 'nuevo').length} nuevo(s) por revisar`],
      [K.pesos(ventas), 'Ventas simuladas', `Ticket promedio ${K.pesos(validos.length ? Math.round(ventas / validos.length) : 0)} · sin cancelados`]]
      .forEach(([v, t, s]) => kpis.append(el('div', { class: 'adm-kpi' }, el('span', { text: t }), el('strong', { text: v }), el('small', { text: s }))));
    p.append(kpis);
    const tarjetas = el('div', { class: 'adm-tarjetas' });
    const barras = (titulo, filas) => {
      const max = Math.max(1, ...filas.map((f) => f[1]));
      const caja = el('div', { class: 'adm-caja' }, el('h3', { text: titulo }));
      const ul = el('ul', { class: 'adm-barras' });
      filas.forEach(([t, n]) => ul.append(el('li', {}, el('span', { text: t }), el('i', { style: `width:${Math.round((n * 100) / max)}%`, 'aria-hidden': 'true' }), el('strong', { text: n }))));
      caja.append(ul); return caja;
    };
    tarjetas.append(barras('Productos por categoría', cats.map((c) => [c.corto || c.nombre, prods.filter((x) => x.categoria === c.id).length])));
    tarjetas.append(barras('Pedidos por estado', ESTADOS.map(([e, t]) => [t, peds.filter((x) => x.estado === e).length])));
    const inv = el('div', { class: 'adm-caja' }, el('h3', { text: 'Inventario por revisar' }));
    const ulInv = el('ul', { class: 'adm-lista-simple' });
    [...agotados, ...bajos].slice(0, 8).forEach((x) => {
      const b = el('button', { type: 'button', class: 'enlace', text: 'Editar', 'aria-label': `Editar ${x.marca} ${x.nombre}` });
      b.addEventListener('click', () => abrirEditor(x.id));
      ulInv.append(el('li', {}, el('span', { text: `${x.marca} ${x.nombre} · ${x.existencias <= 0 ? 'agotado' : x.existencias + ' unid.'}` }), b));
    });
    if (!ulInv.children.length) ulInv.append(el('li', { text: 'Todo el inventario tiene existencias suficientes.' }));
    inv.append(ulInv);
    const ult = el('div', { class: 'adm-caja' }, el('h3', { text: 'Últimos pedidos demo' }));
    const ulP = el('ul', { class: 'adm-lista-simple' });
    peds.slice(0, 5).forEach((x) => ulP.append(el('li', { html: `<span>${esc(x.numero)}${x.ejemplo ? '<span class="adm-ejemplo">Ejemplo</span>' : ''} · ${esc(x.cliente.nombre)} ${esc(x.cliente.apellidos)}</span><span><span class="adm-estado adm-estado--${esc(x.estado)}">${esc(nombreEstado(x.estado))}</span> ${K.pesos(x.total)}</span>` })));
    if (!peds.length) ulP.append(el('li', { text: 'No hay pedidos de demostración.' }));
    ult.append(ulP);
    tarjetas.append(inv, ult);
    p.append(tarjetas);
  }

  /* =================== PRODUCTOS =================== */
  const filtrosProd = { q: '', cat: '', estado: '' };
  function productos() {
    const p = $('#p-productos'); p.innerHTML = '';
    const nuevo = el('button', { type: 'button', class: 'boton boton--primario', id: 'prod-nuevo', html: `${K.icono('mas')} Nuevo producto` });
    nuevo.addEventListener('click', () => abrirEditor(null));
    p.append(encabezado('Productos', 'Edita precio y existencias directamente en la tabla, o abre el editor para el resto de datos.', nuevo));
    const barra = el('div', { class: 'adm-barra' });
    const q = el('input', { id: 'prod-buscar', type: 'search', placeholder: 'Nombre, marca o referencia', value: filtrosProd.q });
    const c = el('select', { id: 'prod-cat' }, el('option', { value: '', text: 'Todas' }), ...cats.map((x) => el('option', { value: x.id, text: x.nombre, selected: filtrosProd.cat === x.id })));
    const e = el('select', { id: 'prod-estado' }, ...[['', 'Todos'], ['publicado', 'Publicados'], ['oculto', 'Ocultos'], ['agotado', 'Agotados']].map(([v, t]) => el('option', { value: v, text: t, selected: filtrosProd.estado === v })));
    barra.append(el('label', { class: 'adm-control adm-control--crece', for: 'prod-buscar' }, 'Buscar', q), el('label', { class: 'adm-control', for: 'prod-cat' }, 'Categoría', c), el('label', { class: 'adm-control', for: 'prod-estado' }, 'Estado', e));
    p.append(barra);
    const conteo = el('p', { class: 'adm-suave', role: 'status', id: 'prod-conteo' });
    const caja = el('div', { class: 'adm-tabla-caja' });
    p.append(conteo, caja);
    const pintarTabla = () => {
      const nq = K.normalizar(filtrosProd.q);
      const lista = prods.filter((x) => (!nq || K.normalizar(`${x.marca} ${x.nombre} ${x.id}`).includes(nq)) && (!filtrosProd.cat || x.categoria === filtrosProd.cat)
        && (!filtrosProd.estado || (filtrosProd.estado === 'oculto' ? x.visible === false : filtrosProd.estado === 'publicado' ? x.visible !== false : x.existencias <= 0)));
      conteo.textContent = `${lista.length} de ${prods.length} productos`;
      const t = el('table', { class: 'adm-tabla' });
      t.innerHTML = '<caption class="sr-only">Productos</caption><thead><tr><th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio (COP)</th><th scope="col">Existencias</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>';
      const tb = el('tbody');
      lista.forEach((x) => {
        const tr = el('tr', { class: x.visible === false ? 'oculto' : '', dataset: { id: x.id } });
        tr.append(el('td', { html: `<div class="adm-prod"><span class="adm-mini" aria-hidden="true">${K.ilustrar(x)}</span><span><strong>${esc(x.marca)} ${esc(x.nombre)}</strong><small>${esc(x.id)}</small></span></div>` }));
        tr.append(el('td', { text: (cats.find((y) => y.id === x.categoria) || {}).nombre || x.categoria }));
        const precio = el('input', { type: 'number', min: 1000, step: 100, value: x.precio, id: `precio-${x.id}`, 'aria-label': `Precio de ${x.marca} ${x.nombre}` });
        precio.addEventListener('change', () => {
          const v = K.entero(precio.value);
          if (v < 1000) { K.avisar('El precio debe ser de al menos $1.000.', { tipo: 'error' }); precio.value = x.precio; return; }
          const prod = prods.find((y) => y.id === x.id);
          prod.precio = v;
          if (prod.precioAnterior && prod.precioAnterior <= v) { prod.precioAnterior = null; K.avisar('El precio anterior era menor o igual al nuevo, así que se quitó la oferta.'); }
          guardarProductos(); K.avisar(`Precio guardado: ${K.pesos(v)}.`);
        });
        const exis = el('input', { type: 'number', min: 0, step: 1, value: x.existencias, id: `exis-${x.id}`, 'aria-label': `Existencias de ${x.marca} ${x.nombre}` });
        exis.addEventListener('change', () => {
          const v = K.entero(exis.value);
          if (v < 0 || v > 99999) { K.avisar('Las existencias deben ser un número entre 0 y 99.999.', { tipo: 'error' }); exis.value = x.existencias; return; }
          prods.find((y) => y.id === x.id).existencias = v; guardarProductos(); K.avisar(`Existencias guardadas: ${v}.`);
          pintarTabla(); const n = document.getElementById(`exis-${x.id}`); if (n) n.focus();
        });
        tr.append(el('td', {}, precio), el('td', {}, exis));
        const d = D.disponibilidad(x);
        tr.append(el('td', { html: `<span class="adm-estado ${x.visible === false ? 'adm-estado--cancelado' : 'adm-estado--entregado'}">${x.visible === false ? 'Oculto' : 'Publicado'}</span><br><small class="adm-suave">${esc(d.texto)}</small>` }));
        const editar = el('button', { type: 'button', class: 'boton boton--borde boton--chico', text: 'Editar', 'aria-label': `Editar ${x.marca} ${x.nombre}` });
        editar.addEventListener('click', () => abrirEditor(x.id));
        const ocultar = el('button', { type: 'button', class: 'boton boton--fantasma boton--chico', id: `vis-${x.id}`, html: `${K.icono(x.visible === false ? 'ojo' : 'ojoNo')} ${x.visible === false ? 'Mostrar' : 'Ocultar'}`, 'aria-label': `${x.visible === false ? 'Mostrar' : 'Ocultar'} ${x.marca} ${x.nombre}` });
        ocultar.addEventListener('click', () => {
          const prod = prods.find((y) => y.id === x.id); prod.visible = prod.visible === false;
          guardarProductos(); K.avisar(prod.visible ? 'Producto publicado en la tienda.' : 'Producto oculto: ya no aparece en la tienda.');
          pintarTabla(); const n = document.getElementById(`vis-${x.id}`); if (n) n.focus();
        });
        tr.append(el('td', {}, el('div', { class: 'adm-acciones' }, editar, ocultar)));
        tb.append(tr);
      });
      if (!lista.length) tb.append(el('tr', {}, el('td', { colspan: 6, text: 'No hay productos con esos filtros.' })));
      t.append(tb); caja.innerHTML = ''; caja.append(t);
    };
    q.addEventListener('input', () => { filtrosProd.q = q.value; pintarTabla(); });
    c.addEventListener('change', () => { filtrosProd.cat = c.value; pintarTabla(); });
    e.addEventListener('change', () => { filtrosProd.estado = e.value; pintarTabla(); });
    pintarTabla();
  }

  /* ---------- Variantes en texto: "Color: Grafito #2B2E3B | Violeta #6A4BF0" ---------- */
  const variantesATexto = (vs) => (vs || []).map((v) => `${v.etiqueta}: ${v.opciones.map((o) => `${o.valor}${o.color ? ' ' + o.color : ''}${o.extra ? ' +' + o.extra : ''}`).join(' | ')}`).join('\n');
  function textoAVariantes(txt) {
    const res = [];
    const errores = [];
    txt.split('\n').map((l) => l.trim()).filter(Boolean).forEach((linea, n) => {
      const m = linea.match(/^([^:]{2,30}):(.+)$/);
      if (!m) { errores.push(`Línea ${n + 1}: use el formato «Etiqueta: opción 1 | opción 2».`); return; }
      const etiqueta = m[1].trim();
      const clave = K.normalizar(etiqueta) === 'color' ? 'color' : slug(etiqueta);
      const opciones = m[2].split('|').map((o) => o.trim()).filter(Boolean).map((o) => {
        const x = o.match(/^(.*?)(?:\s+(#[0-9a-fA-F]{6}))?(?:\s*\+\s*([\d.]+))?$/);
        const op = { valor: x[1].trim() };
        if (x[2]) op.color = x[2].toUpperCase();
        if (x[3]) op.extra = K.entero(x[3].replace(/\./g, ''));
        return op;
      }).filter((o) => o.valor);
      if (!opciones.length) errores.push(`Línea ${n + 1}: falta al menos una opción.`);
      if (clave === 'color' && opciones.some((o) => !o.color)) errores.push(`Línea ${n + 1}: cada color necesita su código, por ejemplo «Grafito #2B2E3B».`);
      if (new Set(opciones.map((o) => o.valor)).size !== opciones.length) errores.push(`Línea ${n + 1}: hay opciones repetidas.`);
      res.push({ clave, etiqueta, opciones });
    });
    return { variantes: res, errores };
  }

  /* ---------- Editor de producto ---------- */
  function abrirEditor(id) {
    const dlg = $('#dlg-producto');
    const original = id ? prods.find((x) => x.id === id) : null;
    const p = original ? JSON.parse(JSON.stringify(original)) : { id: '', nombre: '', marca: '', categoria: cats[0].id, precio: 0, precioAnterior: null, descripcion: '', caracteristicas: [], specs: {}, existencias: 10, etiquetas: ['nuevo'], fecha: new Date().toISOString().slice(0, 10), relevancia: 50, ventas: 0, visible: true, visual: { tipo: 'telefono', estilo: 'isla', color: '#2B2E3B' } };
    $('#dlg-producto-t').textContent = original ? `Editar: ${p.marca} ${p.nombre}` : 'Nuevo producto';
    const campos = $('#prod-campos'); campos.innerHTML = '';
    $('#prod-error').textContent = '';
    const campo = (cid, etiqueta, attrs = {}, ayuda) => {
      const tag = attrs.tag || 'input'; delete attrs.tag;
      const input = el(tag, { id: cid, name: cid, ...attrs });
      if (tag === 'textarea' && attrs.value != null) input.value = attrs.value;
      return el('div', { class: 'campo' }, el('label', { for: cid, html: etiqueta }), input, ayuda ? el('p', { class: 'campo__ayuda', text: ayuda }) : null);
    };
    const s1 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Datos básicos' }));
    const g1 = el('div', { class: 'campos campos--2' });
    g1.append(campo('pf-nombre', 'Nombre comercial', { value: p.nombre, maxlength: 60, required: true }), campo('pf-marca', 'Marca', { value: p.marca, maxlength: 40, required: true, list: 'pf-marcas' }),
      campo('pf-id', 'Referencia (ID)', { value: p.id, maxlength: 20, readonly: !!original, placeholder: 'KT-XX00' }, original ? 'La referencia no se cambia para no romper enlaces ni carritos.' : 'Letras mayúsculas, números y guiones. Se propone una automáticamente.'),
      campo('pf-categoria', 'Categoría', { tag: 'select' }));
    g1.append(el('datalist', { id: 'pf-marcas' }, ...[...new Set(prods.map((x) => x.marca))].map((m) => el('option', { value: m }))));
    s1.append(g1);
    const selCat = $('#pf-categoria', s1);
    cats.forEach((c) => selCat.append(el('option', { value: c.id, text: c.nombre + (c.visible === false ? ' (oculta)' : ''), selected: c.id === p.categoria })));
    const s2 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Precio y existencias' }));
    const g2 = el('div', { class: 'campos campos--2' });
    g2.append(campo('pf-precio', 'Precio (COP, IVA incluido)', { type: 'number', min: 1000, step: 100, value: p.precio || '' }), campo('pf-anterior', 'Precio anterior <small>(opcional, para ofertas)</small>', { type: 'number', min: 0, step: 100, value: p.precioAnterior || '' }),
      campo('pf-existencias', 'Existencias', { type: 'number', min: 0, step: 1, value: p.existencias }, `Con ${D.ajustes().config.pocasUnidades} o menos se muestra «Últimas unidades»; con 0, «Agotado».`), campo('pf-fecha', 'Fecha de lanzamiento', { type: 'date', value: p.fecha }));
    s2.append(g2);
    const s3 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Descripción' }));
    s3.append(campo('pf-descripcion', 'Descripción', { tag: 'textarea', maxlength: 400, value: p.descripcion }), campo('pf-caracteristicas', 'Características principales <small>(una por línea)</small>', { tag: 'textarea', maxlength: 600, value: (p.caracteristicas || []).join('\n') }));
    const et = el('div', { class: 'adm-opciones', role: 'group', 'aria-label': 'Etiquetas' });
    Object.entries(K.config.etiquetas).forEach(([k, t]) => et.append(el('label', { class: 'adm-opcion' }, el('input', { type: 'checkbox', name: 'pf-etiqueta', value: k, checked: (p.etiquetas || []).includes(k) }), t)));
    s3.append(el('p', { class: 'campo__etiqueta', style: 'margin:12px 0 6px;font-weight:600', text: 'Etiquetas' }), et);
    const s4 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Especificaciones técnicas (según la categoría)' }));
    const specsCaja = el('div', { class: 'campos campos--2' });
    s4.append(el('p', { class: 'adm-suave', text: 'Deje vacío lo que no aplica: no se mostrará ni se comparará.' }), specsCaja);
    const pintarSpecs = () => {
      const actuales = {};
      $$('[data-spec]', specsCaja).forEach((i) => { actuales[i.dataset.spec] = i.value; });
      specsCaja.innerHTML = '';
      const cat = cats.find((c) => c.id === selCat.value);
      (cat.specs || []).forEach((s) => specsCaja.append(campo(`pf-spec-${s.clave}`, s.etiqueta, { value: actuales[s.clave] ?? (p.specs || {})[s.clave] ?? '', maxlength: 80, dataset: { spec: s.clave } })));
    };
    selCat.addEventListener('change', pintarSpecs);
    const s5 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Opciones de compra (variantes)' }));
    s5.append(campo('pf-variantes', 'Una opción por línea <small>(opcional)</small>', { tag: 'textarea', value: variantesATexto(p.variantes), placeholder: 'Almacenamiento: 128 GB | 256 GB +180000\nColor: Grafito #2B2E3B | Hielo #D9DEEA' }, 'Formato: «Etiqueta: opción | opción +precio extra». Para colores agregue el código, por ejemplo «Grafito #2B2E3B».'));
    const s6 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Imagen' }));
    const g6 = el('div', { class: 'campos campos--2' });
    const tipo = campo('pf-tipo', 'Dibujo', { tag: 'select' });
    K.tiposIlustracion.forEach((t) => $('select', tipo).append(el('option', { value: t, text: t, selected: p.visual.tipo === t })));
    const estilos = [...new Set(Object.values(K.estilosSugeridos).flat())];
    g6.append(tipo, campo('pf-estilo', 'Estilo del dibujo', { value: p.visual.estilo || '', list: 'pf-estilos', maxlength: 20 }, 'Cambia detalles del dibujo (cámaras, tamaño…).'),
      campo('pf-color', 'Color del dibujo', { type: 'color', value: p.visual.color || '#2B2E3B' }), campo('pf-imagen', 'Foto real <small>(opcional)</small>', { value: p.imagen || '', placeholder: 'assets/productos/foto.webp', maxlength: 300 }, 'Ruta en assets/ o enlace https. Si se indica, reemplaza el dibujo.'));
    g6.append(el('datalist', { id: 'pf-estilos' }, ...estilos.map((x) => el('option', { value: x }))));
    s6.append(g6);
    const s7 = el('fieldset', { class: 'adm-seccion' }, el('legend', { text: 'Publicación' }));
    s7.append(el('label', { class: 'adm-opcion' }, el('input', { type: 'checkbox', id: 'pf-visible', checked: p.visible !== false }), 'Visible en la tienda'),
      campo('pf-relevancia', 'Relevancia (0 a 100) <small>para el orden «Relevancia»</small>', { type: 'number', min: 0, max: 100, value: p.relevancia ?? 50 }));
    campos.append(s1, s2, s3, s4, s5, s6, s7);
    pintarSpecs();

    const leer = () => {
      const v = (x) => ($('#' + x, campos) || {}).value ?? '';
      const specs = {};
      $$('[data-spec]', campos).forEach((i) => { if (i.value.trim()) specs[i.dataset.spec] = i.value.trim(); });
      return {
        ...p, nombre: v('pf-nombre').trim(), marca: v('pf-marca').trim(), id: v('pf-id').trim().toUpperCase(), categoria: v('pf-categoria'),
        precio: K.entero(v('pf-precio')), precioAnterior: v('pf-anterior') ? K.entero(v('pf-anterior')) : null, existencias: K.entero(v('pf-existencias')), fecha: v('pf-fecha'),
        descripcion: v('pf-descripcion').trim(), caracteristicas: v('pf-caracteristicas').split('\n').map((x) => x.trim()).filter(Boolean),
        etiquetas: $$('[name="pf-etiqueta"]:checked', campos).map((i) => i.value), specs,
        visual: { tipo: v('pf-tipo'), estilo: v('pf-estilo').trim(), color: v('pf-color') }, imagen: v('pf-imagen').trim() || undefined,
        visible: $('#pf-visible', campos).checked, relevancia: Math.min(100, Math.max(0, K.entero(v('pf-relevancia'))))
      };
    };
    const vista = () => {
      const x = leer(); const c = cats.find((y) => y.id === x.categoria);
      $('#prod-vista').style.setProperty('--tono', (c && c.tono) || '#F3F5FA');
      $('#prod-vista').innerHTML = K.ilustrar(x);
    };
    campos.oninput = vista; campos.onchange = vista;
    if (!original) {
      const proponer = () => {
        const c = cats.find((y) => y.id === selCat.value);
        const pref = 'KT-' + (c.id.slice(0, 2).toUpperCase());
        let n = 1; while (prods.some((x) => x.id === `${pref}${String(n).padStart(2, '0')}`)) n++;
        const idc = $('#pf-id', campos); if (!idc.dataset.tocado) idc.value = `${pref}${String(n).padStart(2, '0')}`;
      };
      $('#pf-id', campos).addEventListener('input', (e) => { e.target.dataset.tocado = '1'; });
      selCat.addEventListener('change', proponer); proponer();
    }
    vista();
    const eliminar = $('#prod-eliminar');
    eliminar.hidden = !original;
    eliminar.textContent = 'Eliminar producto'; eliminar.dataset.confirmar = '';
    eliminar.onclick = () => {
      if (eliminar.dataset.confirmar !== '1') { eliminar.dataset.confirmar = '1'; eliminar.textContent = '¿Eliminar? Toca de nuevo'; return; }
      prods = prods.filter((x) => x.id !== original.id); guardarProductos(); dlg.close(); K.avisar('Producto eliminado.'); productos();
    };
    $('#form-producto').onsubmit = (e) => {
      e.preventDefault();
      const x = leer();
      const errores = [];
      if (x.nombre.length < 2) errores.push('Escribe el nombre.');
      if (x.marca.length < 2) errores.push('Escribe la marca.');
      if (!/^[A-Z0-9-]{3,20}$/.test(x.id)) errores.push('La referencia debe tener de 3 a 20 caracteres: letras mayúsculas, números o guiones.');
      if (!original && prods.some((y) => y.id === x.id)) errores.push('Ya existe un producto con esa referencia.');
      if (x.precio < 1000) errores.push('El precio debe ser de al menos $1.000.');
      if (x.precioAnterior != null && x.precioAnterior <= x.precio) errores.push('El precio anterior debe ser mayor que el precio actual (o déjelo vacío).');
      if (x.existencias < 0) errores.push('Las existencias no pueden ser negativas.');
      if (x.descripcion.length < 10) errores.push('Escribe una descripción de al menos 10 caracteres.');
      if (x.imagen && !/^(https:\/\/|assets\/)/.test(x.imagen)) errores.push('La foto debe ser una ruta en assets/ o un enlace https.');
      const v = textoAVariantes($('#pf-variantes', campos).value);
      errores.push(...v.errores);
      x.variantes = v.variantes.length ? v.variantes : undefined;
      if (!x.imagen) delete x.imagen;
      if (errores.length) { $('#prod-error').innerHTML = errores.map(esc).join('<br>'); $('#prod-error').focus(); return; }
      if (original) prods = prods.map((y) => (y.id === original.id ? x : y)); else prods = [x, ...prods];
      guardarProductos(); dlg.close();
      K.avisar(original ? 'Producto actualizado. La tienda ya muestra los cambios en este navegador.' : 'Producto creado.');
      if (!$('#p-productos').hidden) productos(); else resumen();
    };
    $$('[data-cerrar]', dlg).forEach((b) => { b.onclick = () => dlg.close(); });
    dlg.showModal();
    $('#pf-nombre').focus();
  }

  /* =================== CATEGORÍAS =================== */
  function categorias() {
    const p = $('#p-categorias'); p.innerHTML = '';
    p.append(encabezado('Categorías', 'Los cambios se guardan al salir de cada campo. Ocultar una categoría oculta también sus productos en la tienda.'));
    const lista = el('ul', { class: 'adm-categorias' });
    cats.forEach((c, i) => {
      const n = prods.filter((x) => x.categoria === c.id).length;
      const li = el('li', { class: `adm-categoria${c.visible === false ? ' adm-categoria--oculta' : ''}` });
      li.append(el('span', { class: 'adm-categoria__icono', style: `--tono:${c.tono}`, 'aria-hidden': 'true', html: K.icono(c.icono) }));
      const g = el('div', { class: 'adm-categoria__campos' });
      const f = (clave, etiqueta, attrs = {}) => {
        const id = `cat-${clave}-${c.id}`;
        const input = el(attrs.tag || 'input', { id, value: c[clave] ?? '', ...attrs, tag: null });
        if (attrs.tag === 'textarea') input.value = c[clave] || '';
        input.addEventListener('change', () => {
          const v = input.value.trim();
          if (clave !== 'tono' && v.length < 2) { K.avisar('Escribe al menos 2 caracteres.', { tipo: 'error' }); input.value = c[clave]; return; }
          cats[i][clave] = v; guardarCategorias(); K.avisar('Categoría guardada.');
        });
        return el('div', { class: `campo${attrs.ancho ? ' campo--ancho' : ''}` }, el('label', { for: id, text: etiqueta }), input);
      };
      g.append(f('nombre', 'Nombre', { maxlength: 40 }), f('corto', 'Nombre corto (menú)', { maxlength: 16 }), f('tono', 'Color de fondo', { type: 'color' }), f('descripcion', 'Descripción', { maxlength: 160, ancho: true }));
      g.append(el('p', { class: 'adm-suave campo--ancho', style: 'margin:0', text: `${n} producto(s) · ID: ${c.id} · ${c.specs.length} especificaciones (${c.specs.map((s) => s.etiqueta).join(', ')})` }));
      li.append(g);
      const acc = el('div', { class: 'adm-acciones' });
      const btn = (txt, fn, attrs = {}) => { const b = el('button', { type: 'button', class: 'boton boton--borde boton--chico', text: txt, ...attrs }); b.addEventListener('click', fn); return b; };
      acc.append(btn(c.visible === false ? 'Mostrar' : 'Ocultar', () => { cats[i].visible = c.visible === false; guardarCategorias(); K.avisar(cats[i].visible ? 'Categoría visible.' : 'Categoría oculta en la tienda.'); categorias(); }, { id: `cat-vis-${c.id}` }));
      if (i > 0) acc.append(btn('Subir', () => { [cats[i - 1], cats[i]] = [cats[i], cats[i - 1]]; guardarCategorias(); categorias(); }, { 'aria-label': `Subir ${c.nombre}` }));
      if (i < cats.length - 1) acc.append(btn('Bajar', () => { [cats[i + 1], cats[i]] = [cats[i], cats[i + 1]]; guardarCategorias(); categorias(); }, { 'aria-label': `Bajar ${c.nombre}` }));
      const borrar = el('button', { type: 'button', class: 'boton boton--peligro boton--chico', text: 'Eliminar', disabled: n > 0, title: n > 0 ? 'Mueva o elimine sus productos primero' : null });
      confirmarDoble(borrar, '¿Seguro?', () => { cats = cats.filter((x) => x.id !== c.id); guardarCategorias(); K.avisar('Categoría eliminada.'); categorias(); });
      acc.append(borrar);
      li.append(acc);
      lista.append(li);
    });
    p.append(lista);
    // Nueva categoría
    const form = el('form', { class: 'adm-bloque', novalidate: true, style: 'margin-top:18px', 'aria-labelledby': 'nueva-cat-t' });
    form.innerHTML = `<h3 id="nueva-cat-t" style="margin:0 0 12px">Nueva categoría</h3>
      <div class="campos campos--2">
        <div class="campo"><label for="nc-nombre">Nombre</label><input id="nc-nombre" maxlength="40"></div>
        <div class="campo"><label for="nc-icono">Icono</label><select id="nc-icono">${ICONOS_CAT.map((x) => `<option>${x}</option>`).join('')}</select></div>
        <div class="campo"><label for="nc-base">Especificaciones</label><select id="nc-base"><option value="">Ficha básica (tipo, conectividad, compatibilidad)</option>${cats.map((c) => `<option value="${esc(c.id)}">Copiar las de ${esc(c.nombre)}</option>`).join('')}</select></div>
        <div class="campo"><label for="nc-desc">Descripción</label><input id="nc-desc" maxlength="160"></div>
      </div>
      <p class="campo__error" id="nc-error" role="alert"></p>
      <button class="boton boton--primario" type="submit">Crear categoría</button>`;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = $('#nc-nombre', form).value.trim();
      const id = slug(nombre);
      const err = $('#nc-error', form);
      if (nombre.length < 3) { err.textContent = 'Escribe un nombre de al menos 3 caracteres.'; $('#nc-nombre', form).focus(); return; }
      if (cats.some((c) => c.id === id)) { err.textContent = 'Ya existe una categoría con ese nombre.'; return; }
      const base = cats.find((c) => c.id === $('#nc-base', form).value);
      cats.push({ id, nombre, corto: nombre.slice(0, 16), icono: $('#nc-icono', form).value, tono: '#EEF1F8', descripcion: $('#nc-desc', form).value.trim() || nombre,
        specs: base ? JSON.parse(JSON.stringify(base.specs)) : [{ clave: 'tipo', etiqueta: 'Tipo', filtro: true }, { clave: 'conectividad', etiqueta: 'Conectividad' }, { clave: 'compatibilidad', etiqueta: 'Compatibilidad' }] });
      guardarCategorias(); K.avisar('Categoría creada. Ahora puedes asignarle productos.'); categorias();
    });
    p.append(form);
  }

  /* =================== PEDIDOS =================== */
  const filtrosPed = { q: '', estado: '' };
  function pedidos() {
    const p = $('#p-pedidos'); p.innerHTML = '';
    const csv = el('button', { type: 'button', class: 'boton boton--oscuro', id: 'ped-csv', html: `${K.icono('descarga')} Exportar CSV` });
    p.append(encabezado('Pedidos de demostración', 'Compras terminadas en la tienda desde ESTE navegador, más 5 pedidos de ejemplo. Ninguno es real ni llegó a un servidor.', csv));
    const barra = el('div', { class: 'adm-barra' });
    const q = el('input', { id: 'ped-buscar', type: 'search', placeholder: 'Número, cliente o correo', value: filtrosPed.q });
    const e = el('select', { id: 'ped-estado' }, el('option', { value: '', text: 'Todos' }), ...ESTADOS.map(([v, t]) => el('option', { value: v, text: t, selected: filtrosPed.estado === v })));
    const borrarDemo = el('button', { type: 'button', class: 'boton boton--peligro boton--chico', id: 'ped-borrar', text: 'Borrar compras de prueba' });
    const borrarEj = el('button', { type: 'button', class: 'boton boton--borde boton--chico', id: 'ped-ejemplos', text: 'Quitar ejemplos' });
    barra.append(el('label', { class: 'adm-control adm-control--crece', for: 'ped-buscar' }, 'Buscar', q), el('label', { class: 'adm-control', for: 'ped-estado' }, 'Estado', e), borrarEj, borrarDemo);
    p.append(barra);
    const conteo = el('p', { class: 'adm-suave', role: 'status', id: 'ped-conteo' });
    const lista = el('div', { class: 'adm-pedidos', id: 'ped-lista' });
    p.append(conteo, lista);
    const filtrados = () => {
      const nq = K.normalizar(filtrosPed.q);
      return T.pedidos().filter((x) => (!filtrosPed.estado || x.estado === filtrosPed.estado) && (!nq || K.normalizar(`${x.numero} ${x.cliente.nombre} ${x.cliente.apellidos} ${x.cliente.correo}`).includes(nq)));
    };
    const pintarLista = () => {
      const ls = filtrados();
      conteo.textContent = `${ls.length} pedido(s)`;
      lista.innerHTML = '';
      if (!ls.length) lista.append(el('p', { class: 'vacio', text: 'No hay pedidos con esos filtros. Haz una compra de demostración en la tienda para verla aquí.' }));
      ls.forEach((x) => {
        const d = el('details', { class: 'adm-pedido', dataset: { numero: x.numero } });
        d.append(el('summary', { html: `<span class="adm-pedido__num">${esc(x.numero)}</span>${x.ejemplo ? '<span class="adm-ejemplo">Ejemplo</span>' : ''}<span class="adm-suave">${esc(fechaCorta(x.fecha))}</span><span>${esc(x.cliente.nombre)} ${esc(x.cliente.apellidos)}</span><span class="adm-estado adm-estado--${esc(x.estado)}">${esc(nombreEstado(x.estado))}</span><span class="adm-pedido__total">${K.pesos(x.total)}</span>` }));
        const cuerpo = el('div', { class: 'adm-pedido__cuerpo' });
        cuerpo.innerHTML = `<div><h4>Cliente</h4><p>${esc(x.cliente.nombre)} ${esc(x.cliente.apellidos)}</p><p>${esc(x.cliente.correo)}</p><p>${esc(x.cliente.telefono)}</p>
          <h4>Entrega</h4><p>${esc(x.entrega.metodo)}</p><p>${esc(x.entrega.direccion || 'Recoge en tienda')}${x.entrega.complemento ? ', ' + esc(x.entrega.complemento) : ''}</p><p>${esc(x.entrega.ciudad)}, ${esc(x.entrega.departamento)}</p></div>
          <div><h4>Productos</h4>${x.items.map((i) => `<p>${i.cantidad} × ${esc(i.nombre)} — ${K.pesos(i.unitario * i.cantidad)}${i.opciones ? `<br><small class="adm-suave">${esc(i.opciones)}</small>` : ''}</p>`).join('')}
          <h4>Totales</h4><p>Subtotal ${K.pesos(x.subtotal)}${x.descuento ? ` · Descuento −${K.pesos(x.descuento)}${x.cupon ? ` (${esc(x.cupon)})` : ''}` : ''} · Envío ${x.envio ? K.pesos(x.envio) : 'gratis'}</p><p><strong>Total ${K.pesos(x.total)}</strong> (simulado, sin cobro)</p></div>`;
        const acc = el('div', {});
        const sel = el('select', { id: `estado-${x.numero}` }, ...ESTADOS.map(([v, t]) => el('option', { value: v, text: t, selected: x.estado === v })));
        sel.addEventListener('change', () => {
          const todos = T.pedidos().map((y) => (y.numero === x.numero ? { ...y, estado: sel.value } : y));
          T.guardarPedidos(todos); K.avisar(`Pedido ${x.numero}: ${nombreEstado(sel.value)}.`);
          const abierto = x.numero; pintarLista();
          const det = lista.querySelector(`[data-numero="${CSS.escape(abierto)}"]`); if (det) { det.open = true; const s = det.querySelector('select'); if (s) s.focus(); }
        });
        acc.append(el('h4', {}, 'Estado'), el('label', { class: 'adm-control', for: `estado-${x.numero}` }, 'Cambiar estado', sel));
        if (x.cliente.telefono) acc.append(el('p', { class: 'adm-suave', style: 'margin-top:10px', text: 'En una tienda real, aquí se avisaría al cliente por correo o WhatsApp.' }));
        cuerpo.append(acc);
        d.append(cuerpo);
        lista.append(d);
      });
    };
    q.addEventListener('input', () => { filtrosPed.q = q.value; pintarLista(); });
    e.addEventListener('change', () => { filtrosPed.estado = e.value; pintarLista(); });
    csv.addEventListener('click', () => {
      const ls = filtrados();
      if (!ls.length) { K.avisar('No hay pedidos para exportar.', { tipo: 'error' }); return; }
      const filas = [['Número', 'Ejemplo', 'Fecha', 'Estado', 'Nombre', 'Apellidos', 'Correo', 'Teléfono', 'Departamento', 'Ciudad', 'Dirección', 'Complemento', 'Método de entrega', 'Productos', 'Subtotal', 'Descuento', 'Cupón', 'Envío', 'Total']];
      ls.forEach((x) => filas.push([x.numero, x.ejemplo ? 'Sí' : 'No', x.fecha, nombreEstado(x.estado), x.cliente.nombre, x.cliente.apellidos, x.cliente.correo, x.cliente.telefono, x.entrega.departamento, x.entrega.ciudad, x.entrega.direccion, x.entrega.complemento, x.entrega.metodo,
        x.items.map((i) => `${i.cantidad} x ${i.nombre}${i.opciones ? ' (' + i.opciones + ')' : ''}`).join(' / '), x.subtotal, x.descuento || 0, x.cupon || '', x.envio, x.total]));
      K.descargar(`pedidos-demo-${new Date().toISOString().slice(0, 10)}.csv`, K.csv(filas));
      K.avisar(`CSV descargado con ${ls.length} pedido(s).`);
    });
    confirmarDoble(borrarDemo, '¿Borrar? Toca de nuevo', () => { T.guardarPedidos(T.pedidos().filter((x) => x.ejemplo)); K.avisar('Compras de prueba borradas.'); pedidos(); });
    confirmarDoble(borrarEj, '¿Quitar? Toca de nuevo', () => { T.guardarPedidos(T.pedidos().filter((x) => !x.ejemplo)); K.avisar('Pedidos de ejemplo quitados.'); pedidos(); });
    pintarLista();
  }

  /* =================== CONFIGURACIÓN =================== */
  function configuracion() {
    const p = $('#p-config'); p.innerHTML = '';
    const a = D.copiaAjustes();
    p.append(encabezado('Configuración de la tienda', 'Datos que aparecen en la tienda, el pie y las páginas de información.'));
    const form = el('form', { id: 'form-config', novalidate: true });
    const bloque = (titulo, filas) => {
      const fs = el('fieldset', { class: 'adm-bloque' }, el('legend', { text: titulo }));
      const g = el('div', { class: 'campos campos--2' });
      filas.forEach(([ruta, etiqueta, attrs = {}]) => {
        const id = 'cf-' + ruta.replace(/[^a-z0-9]+/gi, '-');
        const valor = ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), a);
        const input = el(attrs.tag || 'input', { id, dataset: { ruta }, maxlength: attrs.maxlength || 120, type: attrs.type, min: attrs.min, step: attrs.step });
        input.value = Array.isArray(valor) ? valor.join('\n') : valor ?? '';
        g.append(el('div', { class: 'campo', style: attrs.tag === 'textarea' ? 'grid-column:1/-1' : null }, el('label', { for: id, html: etiqueta }), input, attrs.ayuda ? el('p', { class: 'campo__ayuda', text: attrs.ayuda }) : null));
      });
      fs.append(g); form.append(fs);
    };
    bloque('Marca', [['marca.nombre', 'Nombre de la tienda'], ['marca.eslogan', 'Eslogan'], ['marca.logo.texto', 'Logo: texto', { maxlength: 20 }], ['marca.logo.sufijo', 'Logo: sufijo', { maxlength: 12 }], ['marca.logo.imagen', 'Logo: archivo <small>(opcional)</small>', { ayuda: 'Ruta en assets/, por ejemplo assets/logo.svg. Vacío = logo dibujado.' }], ['marca.ciudad', 'Ciudad']]);
    bloque('Contacto y datos legales', [['marca.contacto.correo', 'Correo'], ['marca.contacto.telefono', 'Teléfono'], ['marca.contacto.whatsappEnlace', 'WhatsApp (solo números con 57)', { maxlength: 15 }], ['marca.contacto.horario', 'Horario'], ['marca.contacto.direccion', 'Dirección'], ['marca.legal.razonSocial', 'Razón social'], ['marca.legal.nit', 'NIT']]);
    bloque('Portada y franja', [['marca.hero.antetitulo', 'Antetítulo de la portada'], ['marca.hero.titulo', 'Título de la portada'], ['marca.hero.texto', 'Texto de la portada', { tag: 'textarea', maxlength: 300 }], ['marca.franja', 'Mensajes de la franja superior <small>(uno por línea; {envioGratis} se reemplaza solo)</small>', { tag: 'textarea', maxlength: 400 }]]);
    bloque('Envíos y cambios', [['config.envioGratisDesde', 'Envío estándar gratis desde (COP)', { type: 'number', min: 0, step: 1000 }], ['config.diasCambio', 'Días para cambios', { type: 'number', min: 0, step: 1 }], ['config.pocasUnidades', 'Avisar «últimas unidades» con', { type: 'number', min: 0, step: 1 }],
      ...a.config.metodosEntrega.flatMap((m, i) => [[`config.metodosEntrega.${i}.costo`, `${esc(m.nombre)}: costo (COP)`, { type: 'number', min: 0, step: 100 }], [`config.metodosEntrega.${i}.detalle`, `${esc(m.nombre)}: tiempo o detalle`]])]);
    bloque('Cupones de demostración', a.config.cupones.flatMap((c, i) => [[`config.cupones.${i}.codigo`, `Cupón ${i + 1}: código`, { maxlength: 20 }], [`config.cupones.${i}.valor`, `Cupón ${i + 1}: ${c.tipo === 'porcentaje' ? 'porcentaje' : 'valor en COP'}`, { type: 'number', min: 1, step: 1 }], [`config.cupones.${i}.minimo`, `Cupón ${i + 1}: compra mínima (COP)`, { type: 'number', min: 0, step: 1000 }], [`config.cupones.${i}.descripcion`, `Cupón ${i + 1}: descripción`]]));
    const err = el('p', { class: 'campo__error', id: 'cf-error', role: 'alert', tabindex: '-1' });
    const restaurar = el('button', { type: 'button', class: 'boton boton--peligro', id: 'cf-restaurar', text: 'Restaurar todos los datos originales' });
    form.append(err, el('div', { class: 'adm-barra' }, el('button', { type: 'submit', class: 'boton boton--primario', text: 'Guardar configuración' }), el('span', { style: 'flex:1' }), restaurar));
    form.append(el('p', { class: 'adm-suave', text: 'Restaurar borra los cambios de productos, categorías y configuración hechos en este navegador (no borra los pedidos demo).' }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errores = [];
      $$('[data-ruta]', form).forEach((i) => {
        const partes = i.dataset.ruta.split('.');
        let o = a; partes.slice(0, -1).forEach((k) => { o = o[k]; });
        const k = partes[partes.length - 1];
        let v = i.value.trim();
        i.removeAttribute('aria-invalid');
        if (i.type === 'number') { v = K.entero(v); if (v < 0 || i.value === '') { errores.push(`Revisa el campo «${i.labels[0].textContent}».`); i.setAttribute('aria-invalid', 'true'); } }
        if (Array.isArray(o[k])) v = i.value.split('\n').map((x) => x.trim()).filter(Boolean);
        o[k] = v;
      });
      if (!K.validar.correo(a.marca.contacto.correo)) errores.push('El correo de contacto no es válido.');
      if (!/^57\d{10}$/.test(a.marca.contacto.whatsappEnlace)) errores.push('El WhatsApp debe tener 57 seguido de 10 dígitos.');
      if (a.marca.logo.imagen && !/^assets\/[\w./-]+$/.test(a.marca.logo.imagen)) errores.push('El logo debe ser una ruta dentro de assets/.');
      if (!a.marca.nombre || a.marca.nombre.length < 2) errores.push('Escribe el nombre de la tienda.');
      a.config.cupones.forEach((c) => { c.codigo = String(c.codigo).toUpperCase().replace(/\s+/g, ''); if (!/^[A-Z0-9]{3,20}$/.test(c.codigo)) errores.push(`El cupón «${c.codigo}» debe tener de 3 a 20 letras o números.`); if (c.tipo === 'porcentaje' && c.valor > 90) errores.push('Un cupón porcentual no puede superar el 90 %.'); });
      if (errores.length) { err.innerHTML = errores.map(esc).join('<br>'); err.focus(); return; }
      err.textContent = '';
      D.guardar('ajustes', { marca: a.marca, config: a.config });
      $('#adm-logo').innerHTML = K.logoHTML(D.ajustes().marca);
      K.avisar('Configuración guardada. Recarga la tienda para ver los cambios.');
    });
    confirmarDoble(restaurar, '¿Restaurar todo? Toca de nuevo', () => { D.restaurar(); recargar(); K.avisar('Datos originales restaurados.'); pintarTodo(); });
    p.append(form);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
