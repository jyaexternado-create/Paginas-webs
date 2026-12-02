/* =====================================================================
   ECOM-002 · Arranque y enrutador (rutas con #, funcionan sin servidor)
   #/ · #/catalogo · #/categoria/:id · #/producto/:id · #/comparar ·
   #/favoritos · #/carrito · #/checkout · #/perfil · #/info/:pagina
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK, D = KUBIK.datos, T = KUBIK.tienda, V = KUBIK.vistas;
  const el = K.el, esc = K.esc;
  const main = document.getElementById('app');

  function leerRuta() {
    const h = location.hash.replace(/^#\/?/, '');
    const [camino, consulta] = h.split('?');
    const partes = camino.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    return { nombre: partes[0] || 'inicio', arg: partes[1], params: new URLSearchParams(consulta || ''), hash: location.hash };
  }

  const RUTAS = {
    inicio: () => V.inicio(),
    catalogo: (r) => V.catalogo(r.params),
    categoria: (r) => (D.categorias().some((c) => c.id === r.arg) ? V.catalogo(r.params, r.arg) : V.noEncontrado('Esa categoría no existe o está oculta.')),
    producto: (r) => V.producto(r.params, r.arg),
    comparar: () => V.comparar(),
    favoritos: () => V.favoritos(),
    carrito: () => V.carrito(),
    checkout: () => V.checkout(),
    perfil: () => V.perfil(),
    info: (r) => V.info(r.params, r.arg)
  };

  const app = { rutaActual: null };
  // mismaRuta = true: se vuelve a pintar la vista actual (p. ej. tras cambiar el carrito) conservando foco y scroll.
  app.render = (mismaRuta = false) => {
    const r = leerRuta();
    const idFoco = mismaRuta && document.activeElement && main.contains(document.activeElement) ? document.activeElement.id : null;
    const scroll = window.scrollY;
    let res;
    try {
      res = (RUTAS[r.nombre] || (() => V.noEncontrado()))(r);
    } catch (e) {
      console.error(e);
      res = V.noEncontrado('Ocurrió un error al mostrar esta página. Intenta recargar.');
    }
    main.innerHTML = '';
    main.append(res.nodo);
    const nombreTienda = D.ajustes().marca.nombre;
    document.title = res.tituloCompleto ? `${res.titulo} (demostración)` : `${res.titulo} · ${nombreTienda} (demostración)`;
    app.rutaActual = r;
    marcarNav(r);
    if (mismaRuta) {
      window.scrollTo(0, scroll);
      const n = idFoco && document.getElementById(idFoco);
      if (n) n.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      const h1 = main.querySelector('h1');
      if (h1 && app.yaInicio) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
      K.emitir('navegar', r.nombre);
    }
    app.yaInicio = true;
    const b = document.getElementById('buscar');
    if (b && !mismaRuta) b.value = r.nombre === 'catalogo' || r.nombre === 'categoria' ? r.params.get('q') || '' : '';
  };
  K.app = app;

  function marcarNav(r) {
    K.$$('#nav-categorias a').forEach((a) => a.toggleAttribute('aria-current', r.nombre === 'categoria' && a.dataset.cat === r.arg));
    K.$$('#nav-categorias a').forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); });
  }

  /* ---------- Cabecera, menú, pie ---------- */
  function montarMarco() {
    const A = D.ajustes(), m = A.marca;
    K.$('#logo').innerHTML = K.logoHTML(m);
    K.$('#logo-pie').innerHTML = K.logoHTML(m);
    K.$$('[data-icono]').forEach((n) => { n.innerHTML = K.icono(n.dataset.icono); });
    K.$('#abrir-menu').innerHTML = K.icono('menu');
    K.$('.buscador__boton').innerHTML = K.icono('buscar');
    K.$('#menu-movil [data-cerrar]').innerHTML = K.icono('cerrar');

    const nav = K.$('#nav-categorias'); nav.innerHTML = '';
    const menu = K.$('#menu-lista'); menu.innerHTML = '';
    const pieCat = K.$('#pie-categorias'); pieCat.innerHTML = '';
    nav.append(el('li', {}, el('a', { href: '#/catalogo', html: `${K.icono('cubo')} Todo` })));
    D.categorias().forEach((c) => {
      nav.append(el('li', {}, el('a', { href: `#/categoria/${c.id}`, dataset: { cat: c.id }, html: `${K.icono(c.icono)} ${esc(c.corto)}` })));
      menu.append(el('li', {}, el('a', { href: `#/categoria/${c.id}`, html: `${K.icono(c.icono)} ${esc(c.nombre)}` })));
      pieCat.append(el('li', {}, el('a', { href: `#/categoria/${c.id}`, text: c.nombre })));
    });
    menu.append(el('li', { class: 'menu-movil__sep', role: 'presentation' }));
    [['#/catalogo', 'cubo', 'Todo el catálogo'], ['#/comparar', 'comparar', 'Comparador'], ['#/favoritos', 'corazon', 'Favoritos'], ['#/perfil', 'usuario', 'Perfil demo'], ['#/info/preguntas', 'chat', 'Ayuda'], ['admin.html', 'ajustes', 'Panel administrativo (demo)']]
      .forEach(([h, i, t]) => menu.append(el('li', {}, el('a', { href: h, html: `${K.icono(i)} ${t}` }))));

    K.$('#pie-eslogan').textContent = m.eslogan;
    const c = m.contacto;
    K.$('#pie-contacto').innerHTML = `<h2>Contacto</h2><p>${esc(c.correo)}</p><p>${esc(c.telefono)}</p><p>${esc(c.direccion)}</p><p>${esc(c.horario)}</p>`;
    K.$('#pie-legal').textContent = `© ${new Date().getFullYear()} ${m.legal.razonSocial} · NIT ${m.legal.nit} · Plantilla ECOM-002 de JSA Ztudio`;
    K.$('#pie-redes').innerHTML = (m.redes || []).map((r) => `<li><a href="${esc(r.url)}" rel="noopener">${esc(r.nombre)}</a></li>`).join('');

    // Franja rotativa
    const franja = K.$('#franja');
    const textos = (m.franja || []).map((t) => K.plantilla(t));
    let i = 0;
    const pintarFranja = () => { franja.textContent = textos[i % textos.length] || ''; };
    pintarFranja();
    clearInterval(montarMarco.intervalo);
    if (textos.length > 1 && !K.reducido()) montarMarco.intervalo = setInterval(() => { i++; franja.style.opacity = 0; setTimeout(() => { pintarFranja(); franja.style.opacity = 1; }, 300); }, 5000);
  }

  function contadores() {
    const valores = { carrito: T.unidades(), favoritos: T.favoritos().length, comparar: T.comparados().length };
    K.$$('[data-contador]').forEach((n) => {
      const v = valores[n.dataset.contador];
      n.textContent = v; n.hidden = !v;
    });
    K.$('#acc-carrito').setAttribute('aria-label', `Carrito: ${valores.carrito} unidad${valores.carrito === 1 ? '' : 'es'}`);
    K.$('#acc-favoritos').setAttribute('aria-label', `Favoritos: ${valores.favoritos}`);
    K.$('#acc-comparar').setAttribute('aria-label', `Comparar: ${valores.comparar} de 4`);
  }

  function barraComparar() {
    const barra = K.$('#barra-comparar');
    const prods = T.comparados();
    const r = leerRuta().nombre;
    const visible = prods.length > 0 && r !== 'comparar' && r !== 'checkout';
    barra.hidden = !visible;
    document.body.classList.toggle('con-barra-comparar', visible);
    if (!visible) return;
    barra.innerHTML = '';
    const fila = el('div', { class: 'contenedor barra-comparar__fila' });
    const items = el('div', { class: 'barra-comparar__items' });
    prods.forEach((p) => items.append(el('span', { class: 'barra-comparar__item', title: D.nombreCompleto(p), html: K.ilustrar(p) })));
    for (let i = prods.length; i < T.MAX_COMPARAR; i++) items.append(el('span', { class: 'barra-comparar__vacio', 'aria-hidden': 'true' }));
    const limpiar = el('button', { type: 'button', class: 'boton boton--fantasma boton--chico', text: 'Limpiar' });
    limpiar.addEventListener('click', () => { T.limpiarComparar(); K.avisar('Comparación vacía.'); });
    fila.append(items, el('span', { class: 'barra-comparar__texto', text: `${prods.length} de ${T.MAX_COMPARAR} para comparar` }), limpiar,
      el('a', { class: 'boton boton--turquesa boton--chico', href: '#/comparar', text: prods.length > 1 ? `Comparar (${prods.length})` : 'Ver comparación' }));
    barra.append(fila);
  }

  /* ---------- Eventos globales ---------- */
  function iniciar() {
    montarMarco();
    contadores();
    barraComparar();

    const dlg = K.$('#menu-movil');
    const abrir = K.$('#abrir-menu');
    abrir.addEventListener('click', () => { dlg.showModal(); abrir.setAttribute('aria-expanded', 'true'); });
    dlg.addEventListener('close', () => { abrir.setAttribute('aria-expanded', 'false'); abrir.focus(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-cerrar]') || e.target.closest('a')) dlg.close(); });

    K.$('#buscador').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = K.$('#buscar').value.trim().slice(0, 80);
      location.hash = q ? `#/catalogo?q=${encodeURIComponent(q)}` : '#/catalogo';
    });

    window.addEventListener('hashchange', () => app.render());
    K.on('carrito', () => { contadores(); if (['carrito', 'checkout'].includes(app.rutaActual && app.rutaActual.nombre)) app.render(true); });
    K.on('favoritos', () => { contadores(); if (app.rutaActual && app.rutaActual.nombre === 'favoritos') app.render(true); });
    K.on('comparar', () => { contadores(); barraComparar(); if (app.rutaActual && app.rutaActual.nombre === 'comparar') app.render(true); });
    K.on('navegar', () => barraComparar());
    K.on('datos', () => { T.recargar(); montarMarco(); app.render(true); });

    app.render();
    T.avisosCarga.forEach((m) => K.avisar(m, { tipo: 'error' }));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
