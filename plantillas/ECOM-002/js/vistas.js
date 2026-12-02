/* =====================================================================
   ECOM-002 · Vistas de la tienda
   Cada vista recibe los parámetros de la ruta y devuelve { titulo, nodo }.
   Inicio · Catálogo/Categoría · Producto · Comparador · Favoritos ·
   Carrito · Perfil demo · Información · No encontrado
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK, D = KUBIK.datos, T = KUBIK.tienda, U = KUBIK.ui;
  const esc = K.esc, el = K.el;
  const V = {};
  const seccion = (clase, ...hijos) => el('section', { class: `seccion ${clase || ''}` }, el('div', { class: 'contenedor' }, ...hijos));
  const cabeza = (ante, titulo, texto, enlace) => {
    const id = 'h-' + K.normalizar(titulo).replace(/[^a-z0-9]+/g, '-');
    const c = el('div', { class: 'seccion__cabeza' }, el('div', {}, ante ? el('span', { class: 'antetitulo', text: ante }) : null, el('h2', { id, text: titulo }), texto ? el('p', { text: texto }) : null),
      enlace ? el('a', { class: 'ver-todo', href: enlace[1], html: `${esc(enlace[0])} ${K.icono('flecha')}` }) : null);
    c.dataset.titulo = id;
    return c;
  };

  /* =================== INICIO =================== */
  V.inicio = () => {
    const A = D.ajustes(), m = A.marca, prods = D.productos();
    const f = document.createDocumentFragment();
    const h = m.hero;
    const principal = D.producto(h.productoPrincipal) || prods[0];
    const sec = (h.productosSecundarios || []).map((id) => D.producto(id)).filter(Boolean);

    // Hero
    const hero = el('section', { class: 'hero', 'aria-labelledby': 'hero-titulo' });
    const titulo = esc(h.titulo).replace(/(más lejos\.?)$/i, '<em>$1</em>');
    hero.innerHTML = `<div class="contenedor hero__rejilla">
      <div>
        <span class="antetitulo">${esc(h.antetitulo)}</span>
        <h1 id="hero-titulo" tabindex="-1">${titulo}</h1>
        <p class="hero__texto">${esc(h.texto)}</p>
        <div class="hero__botones">
          <a class="boton boton--turquesa" href="#/catalogo">Explorar el catálogo ${K.icono('flecha')}</a>
          <a class="boton boton--borde" href="#/comparar">${K.icono('comparar')} Abrir comparador</a>
        </div>
        <dl class="hero__datos">
          <div><dt class="sr-only">Productos</dt><dd style="margin:0"><strong>${prods.length}</strong><span>productos de ejemplo</span></dd></div>
          <div><dt class="sr-only">Categorías</dt><dd style="margin:0"><strong>${D.categorias().length}</strong><span>categorías</span></dd></div>
          <div><dt class="sr-only">Comparador</dt><dd style="margin:0"><strong>4</strong><span>productos lado a lado</span></dd></div>
        </dl>
      </div>
      <div class="hero__escena" aria-hidden="true">
        <div class="hero__plano"></div>
        ${principal ? `<div class="hero__principal">${K.ilustrar(principal)}</div>` : ''}
        ${sec[0] ? `<div class="hero__secundario hero__secundario--a">${K.ilustrar(sec[0])}</div>` : ''}
        ${sec[1] ? `<div class="hero__secundario hero__secundario--b">${K.ilustrar(sec[1])}</div>` : ''}
        ${principal ? `<span class="hero__chip hero__chip--a"><i></i>${esc(D.nombreCompleto(principal))} · <b>${K.pesos(principal.precio)}</b></span>` : ''}
        ${principal && principal.specs.pantalla ? `<span class="hero__chip hero__chip--b">Pantalla <b>${esc(principal.specs.pantalla)}</b></span>` : ''}
      </div>
    </div>`;
    f.append(hero);

    // Destacados
    const destacados = prods.filter((p) => (p.etiquetas || []).includes('destacado')).sort((a, b) => b.relevancia - a.relevancia).slice(0, 8);
    f.append(seccion('', cabeza('Selección KUBIK', 'Productos destacados', 'Lo que más recomendamos en cada categoría.', ['Ver todo', '#/catalogo']), U.rejilla(destacados)));

    // Categorías
    const cats = D.categorias();
    const listaCat = el('ul', { class: 'categorias' });
    cats.forEach((c, i) => {
      const enCat = prods.filter((p) => p.categoria === c.id);
      const muestra = enCat.slice().sort((a, b) => b.relevancia - a.relevancia)[0];
      listaCat.append(el('li', { style: 'display:contents' },
        el('a', { class: `categoria-tarjeta${i === 0 ? ' categoria-tarjeta--grande' : ''}`, href: `#/categoria/${c.id}`, style: `--tono:${c.tono}`, html: `
          <span class="categoria-tarjeta__num">${String(i + 1).padStart(2, '0')}</span>
          <div><h3>${esc(c.nombre)}</h3><span class="categoria-tarjeta__cantidad">${enCat.length} producto${enCat.length === 1 ? '' : 's'}</span></div>
          <span class="categoria-tarjeta__icono" aria-hidden="true">${K.icono(c.icono)}</span>
          ${muestra ? `<span class="categoria-tarjeta__dibujo" aria-hidden="true">${K.ilustrar(muestra)}</span>` : ''}` })));
    });
    f.append(seccion('seccion--blanca', cabeza('Explora', 'Categorías principales', null, ['Todas las categorías', '#/catalogo']), listaCat));

    // Ofertas
    const ofertas = prods.filter((p) => K.descuentoPct(p.precio, p.precioAnterior) > 0 && D.disponibilidad(p).estado !== 'agotado')
      .sort((a, b) => K.descuentoPct(b.precio, b.precioAnterior) - K.descuentoPct(a.precio, a.precioAnterior));
    if (ofertas.length) {
      const top = ofertas[0];
      const caja = el('div', { class: 'ofertas' });
      const principalOf = el('article', { class: 'oferta-principal', 'aria-labelledby': 'oferta-top' });
      principalOf.innerHTML = `<span class="oferta-principal__pct" aria-hidden="true">-${K.descuentoPct(top.precio, top.precioAnterior)}%</span>
        <span class="antetitulo">Mayor descuento</span>
        <h3 id="oferta-top">${esc(D.nombreCompleto(top))}</h3>
        ${U.precio(top)}
        <a class="boton boton--turquesa" href="${U.url(top)}">Ver oferta ${K.icono('flecha')}</a>
        <div class="oferta-principal__img" aria-hidden="true">${K.ilustrar(top)}</div>`;
      caja.append(principalOf, U.rejilla(ofertas.slice(1, 7), 'rejilla', { sinSpecs: true }));
      f.append(seccion('', cabeza('Precios de demostración', 'Ofertas destacadas', 'Descuentos ilustrativos: los precios son ficticios.', ['Ver ofertas', '#/catalogo?promo=oferta&orden=descuento']), caja));
    }

    // Más vendidos
    const vendidos = prods.slice().sort((a, b) => b.ventas - a.ventas).slice(0, 6);
    const ranking = el('ol', { class: 'ranking' });
    vendidos.forEach((p) => ranking.append(el('li', { html: `<div class="ranking__img" aria-hidden="true">${K.ilustrar(p)}</div>
      <div class="ranking__info"><a href="${U.url(p)}">${esc(D.nombreCompleto(p))}</a><small>${esc((D.categoria(p.categoria) || {}).nombre || '')}</small></div>
      <span class="ranking__precio">${K.pesos(p.precio)}</span>` })));
    f.append(seccion('seccion--blanca', cabeza('Ranking de ejemplo', 'Más vendidos', 'Ordenados por ventas demostrativas.', ['Ver ranking completo', '#/catalogo?orden=vendidos']), ranking));

    // Promo
    const pr = m.promo, catPromo = D.categoria(pr.categoria);
    if (catPromo && catPromo.visible !== false) {
      const enPromo = prods.filter((p) => p.categoria === pr.categoria).slice(0, 3);
      const promo = el('div', { class: 'promo' });
      const cup = (A.config.cupones[0] || {}).codigo || '';
      promo.innerHTML = `<div><span class="antetitulo">${esc(catPromo.nombre)}</span><h2>${esc(pr.titulo)}</h2>
        <p>${esc(pr.texto).replace('{cupon}', `<span class="promo__cupon">${esc(cup)}</span>`).replace('{envioGratis}', K.pesos(A.config.envioGratisDesde))}</p>
        <a class="boton boton--oscuro" href="#/categoria/${esc(catPromo.id)}">Ver ${esc(catPromo.corto.toLowerCase())} ${K.icono('flecha')}</a></div>
        <div class="promo__escena" aria-hidden="true">${enPromo.map((p) => `<div>${K.ilustrar(p)}</div>`).join('')}</div>`;
      f.append(seccion('', promo));
    }

    // Novedades
    const nuevos = prods.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).slice(0, 4);
    f.append(seccion('', cabeza('Recién llegados', 'Novedades', null, ['Ver novedades', '#/catalogo?orden=novedades']), U.rejilla(nuevos)));

    // Beneficios
    const ben = el('ul', { class: 'beneficios' });
    [['camion', 'Envíos a todo el país', `Gratis desde ${K.pesos(A.config.envioGratisDesde)} en envío estándar (condición de ejemplo).`],
      ['escudo', 'Garantía legal', 'Todos los productos nuevos tienen la garantía que exige la Ley 1480 de 2011.'],
      ['cambio', `${A.config.diasCambio} días para cambios`, 'Si el producto está sin uso y en su empaque (política de ejemplo).'],
      ['chat', 'Asesoría antes de comprar', 'Te ayudamos a comparar por WhatsApp en horario de atención.']]
      .forEach(([ic, t, d]) => ben.append(el('li', { class: 'beneficio', html: `<div class="beneficio__icono" aria-hidden="true">${K.icono(ic)}</div><h3>${esc(t)}</h3><p>${esc(d)}</p>` })));
    f.append(seccion('seccion--blanca', cabeza('Compra con información', 'Beneficios de comprar aquí', 'Condiciones de ejemplo que cada comercio debe ajustar.'), ben));

    // Boletín
    const bol = el('div', { class: 'boletin' });
    bol.innerHTML = `<div><span class="antetitulo">Boletín</span><h2 id="boletin-titulo">Lanzamientos y ofertas, sin spam</h2><p>En esta demostración el formulario valida el correo pero no lo guarda ni lo envía.</p></div>
      <form novalidate aria-labelledby="boletin-titulo">
        <label class="sr-only" for="boletin-correo">Correo electrónico</label>
        <input id="boletin-correo" type="email" placeholder="tu@correo.com" autocomplete="email" aria-describedby="boletin-msg">
        <button class="boton boton--turquesa" type="submit">Suscribirme</button>
        <p class="boletin__msg" id="boletin-msg" role="status"></p>
      </form>`;
    bol.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const i = bol.querySelector('input'), msg = bol.querySelector('.boletin__msg');
      const ok = K.validar.correo(i.value);
      i.setAttribute('aria-invalid', !ok);
      msg.className = 'boletin__msg' + (ok ? '' : ' boletin__msg--error');
      msg.textContent = ok ? 'Correo válido. Es una demostración: no se registró en ninguna lista.' : 'Escribe un correo válido, por ejemplo nombre@correo.com.';
      if (ok) i.value = '';
    });
    f.append(seccion('', bol));
    return { titulo: `${m.nombre} · ${m.eslogan}`, nodo: f, tituloCompleto: true };
  };

  /* =================== CATÁLOGO =================== */
  const ORDENES = [['relevancia', 'Relevancia'], ['novedades', 'Novedades'], ['precio-asc', 'Precio: menor a mayor'], ['precio-desc', 'Precio: mayor a menor'], ['descuento', 'Mayor descuento'], ['vendidos', 'Más vendidos']];
  const DISP = [['disponible', 'Disponible'], ['ultimas', 'Últimas unidades'], ['agotado', 'Agotado']];
  const lista = (v) => (v ? v.split(',').map((x) => decodeURIComponent(x)).filter(Boolean) : []);

  function leerEstado(params, catRuta) {
    const q = params;
    const est = { q: q.get('q') || '', cat: lista(q.get('cat')), marca: lista(q.get('marca')), precio: lista(q.get('precio')), disp: lista(q.get('disp')), promo: lista(q.get('promo')), orden: q.get('orden') || 'relevancia', tec: {} };
    if (catRuta && !est.cat.includes(catRuta)) est.cat = [catRuta, ...est.cat];
    for (const [k, v] of q.entries()) if (k.startsWith('s.')) est.tec[k.slice(2)] = lista(v);
    if (!ORDENES.some(([o]) => o === est.orden)) est.orden = 'relevancia';
    est.cat = est.cat.filter((c) => D.categorias().some((x) => x.id === c));
    if (est.cat.length !== 1) est.tec = {};
    return est;
  }
  function hashDe(est) {
    const p = [];
    const add = (k, arr) => { if (arr && arr.length) p.push(`${k}=${arr.map(encodeURIComponent).join(',')}`); };
    if (est.q) p.push(`q=${encodeURIComponent(est.q)}`);
    const unaCat = est.cat.length === 1;
    if (!unaCat) add('cat', est.cat);
    add('marca', est.marca); add('precio', est.precio); add('disp', est.disp); add('promo', est.promo);
    if (unaCat) Object.entries(est.tec).forEach(([k, v]) => add(`s.${k}`, v));
    if (est.orden !== 'relevancia') p.push(`orden=${est.orden}`);
    return (unaCat ? `#/categoria/${est.cat[0]}` : '#/catalogo') + (p.length ? '?' + p.join('&') : '');
  }
  // Aplica todos los filtros excepto el grupo indicado (para contar opciones).
  function filtrar(est, excepto) {
    let res = D.buscar(est.q, D.productos());
    const r = K.datos.ajustes().config.rangosPrecio;
    return res.filter(({ p }) => {
      if (excepto !== 'cat' && est.cat.length && !est.cat.includes(p.categoria)) return false;
      if (excepto !== 'marca' && est.marca.length && !est.marca.includes(p.marca)) return false;
      if (excepto !== 'precio' && est.precio.length && !est.precio.some((id) => { const x = r.find((y) => y.id === id); return x && p.precio >= x.min && p.precio <= x.max; })) return false;
      if (excepto !== 'disp' && est.disp.length && !est.disp.includes(D.disponibilidad(p).estado)) return false;
      if (excepto !== 'promo' && est.promo.includes('oferta') && !K.descuentoPct(p.precio, p.precioAnterior)) return false;
      for (const [k, vals] of Object.entries(est.tec)) if (excepto !== 's.' + k && vals.length && !vals.includes((p.specs || {})[k])) return false;
      return true;
    });
  }
  function ordenar(res, orden, hayBusqueda) {
    const pct = (p) => K.descuentoPct(p.precio, p.precioAnterior);
    const f = {
      relevancia: (a, b) => (hayBusqueda ? b.puntaje - a.puntaje : 0) || b.p.relevancia - a.p.relevancia,
      novedades: (a, b) => String(b.p.fecha).localeCompare(String(a.p.fecha)),
      'precio-asc': (a, b) => a.p.precio - b.p.precio,
      'precio-desc': (a, b) => b.p.precio - a.p.precio,
      descuento: (a, b) => pct(b.p) - pct(a.p) || a.p.precio - b.p.precio,
      vendidos: (a, b) => b.p.ventas - a.p.ventas
    }[orden];
    return res.slice().sort(f).map((x) => x.p);
  }
  const ordenarValores = (vals) => vals.sort((a, b) => (K.numeroSpec(a) ?? Infinity) - (K.numeroSpec(b) ?? Infinity) || String(a).localeCompare(String(b), 'es'));

  function formularioFiltros(est, prefijo, alCambiar) {
    const form = el('form', { class: 'filtros__form', 'aria-label': 'Filtros' });
    form.addEventListener('submit', (e) => e.preventDefault());
    const grupo = (titulo, clave, opciones, contar) => {
      if (!opciones.length) return;
      const fs = el('fieldset', { class: 'filtros__grupo' }, el('legend', { text: titulo }));
      opciones.forEach(([valor, etiqueta]) => {
        const id = `${prefijo}-${clave}-${K.normalizar(valor).replace(/[^a-z0-9]+/g, '-')}`;
        const activo = (clave.startsWith('s.') ? est.tec[clave.slice(2)] || [] : est[clave]).includes(valor);
        const n = contar(valor);
        const input = el('input', { type: 'checkbox', id, value: valor, checked: activo, dataset: { grupo: clave } });
        input.addEventListener('change', () => alCambiar(clave, valor, input.checked, id));
        fs.append(el('label', { class: 'opcion-filtro', for: id }, input, el('span', { text: etiqueta }), el('span', { 'aria-label': `${n} resultados`, text: n })));
      });
      form.append(fs);
    };
    const contarCon = (grupoId, fn) => { const base = filtrar(est, grupoId); return (v) => base.filter(({ p }) => fn(p, v)).length; };
    const cats = D.categorias();
    grupo('Categoría', 'cat', cats.map((c) => [c.id, c.nombre]), contarCon('cat', (p, v) => p.categoria === v));
    const prodsCat = D.productos().filter((p) => !est.cat.length || est.cat.includes(p.categoria));
    grupo('Marca', 'marca', D.marcas(prodsCat).map((m) => [m, m]), contarCon('marca', (p, v) => p.marca === v));
    const rangos = K.datos.ajustes().config.rangosPrecio;
    grupo('Precio', 'precio', rangos.map((r) => [r.id, r.etiqueta]), contarCon('precio', (p, v) => { const r = rangos.find((x) => x.id === v); return p.precio >= r.min && p.precio <= r.max; }));
    grupo('Disponibilidad', 'disp', DISP, contarCon('disp', (p, v) => D.disponibilidad(p).estado === v));
    grupo('Promociones', 'promo', [['oferta', 'En oferta']], contarCon('promo', (p) => K.descuentoPct(p.precio, p.precioAnterior) > 0));
    if (est.cat.length === 1) {
      const cat = D.categoria(est.cat[0]);
      cat.specs.filter((s) => s.filtro).forEach((s) => {
        const vals = ordenarValores([...new Set(D.productos().filter((p) => p.categoria === cat.id && p.specs && p.specs[s.clave]).map((p) => p.specs[s.clave]))]);
        if (vals.length > 1) grupo(s.etiqueta, 's.' + s.clave, vals.map((v) => [v, v]), contarCon('s.' + s.clave, (p, v) => (p.specs || {})[s.clave] === v));
      });
    }
    return form;
  }

  let actualizarDialogo = null;
  K.on('ruta-catalogo', () => actualizarDialogo && actualizarDialogo());
  V.catalogo = (params, catRuta) => {
    let est = leerEstado(params, catRuta);
    const raiz = el('div');
    const cab = el('div');
    const cuerpo = el('div', { class: 'contenedor catalogo' });
    const aside = el('aside', { class: 'filtros', 'aria-labelledby': 'filtros-titulo' });
    const resultados = el('div', { class: 'resultados' });
    cuerpo.append(aside, resultados);
    raiz.append(cab, cuerpo);
    let dialogo = null;

    const pintarCabeza = () => {
      cab.innerHTML = '';
      const unica = est.cat.length === 1 ? D.categoria(est.cat[0]) : null;
      const bloque = el('div', { class: `cat-cabeza${unica ? ' cat-cabeza--categoria' : ''}`, style: unica ? `--tono:${unica.tono}` : null });
      const c = el('div', { class: 'contenedor' });
      c.append(U.migas([['Inicio', '#/'], ['Catálogo', '#/catalogo'], ...(unica ? [[unica.nombre]] : [])]));
      const fila = el('div', { class: 'cat-cabeza__fila' });
      const texto = el('div', {}, el('h1', { class: 'pagina-titulo', tabindex: '-1', text: unica ? unica.nombre : est.q ? `Resultados para «${est.q}»` : 'Todo el catálogo' }),
        el('p', { text: unica ? unica.descripcion : 'Filtra por categoría, marca, precio, disponibilidad y especificaciones. Puedes combinar todos los filtros.' }));
      if (unica) {
        const sub = el('div', { class: 'cat-cabeza__subcats' });
        D.categorias().filter((x) => x.id !== unica.id).slice(0, 7).forEach((x) => sub.append(el('a', { href: `#/categoria/${x.id}`, text: x.corto })));
        texto.append(sub);
      }
      fila.append(texto);
      if (unica) {
        const muestra = D.productos().filter((p) => p.categoria === unica.id).sort((a, b) => b.relevancia - a.relevancia)[0];
        if (muestra) fila.append(el('div', { class: 'cat-cabeza__dibujo', 'aria-hidden': 'true', html: K.ilustrar(muestra) }));
      }
      c.append(fila); bloque.append(c); cab.append(bloque);
    };

    const cambiar = (clave, valor, activo, idFoco) => {
      if (clave.startsWith('s.')) {
        const k = clave.slice(2); const arr = est.tec[k] || [];
        est.tec[k] = activo ? [...arr, valor] : arr.filter((x) => x !== valor);
      } else est[clave] = activo ? [...est[clave], valor] : est[clave].filter((x) => x !== valor);
      if (clave === 'cat') { est.tec = {}; est.marca = est.marca.filter((mm) => D.productos().some((p) => p.marca === mm && (!est.cat.length || est.cat.includes(p.categoria)))); }
      actualizar(idFoco);
    };
    const actualizar = (idFoco) => {
      history.replaceState(null, '', hashDe(est));
      K.app && K.app.rutaActual && (K.app.rutaActual.hash = location.hash);
      pintar();
      K.emitir('ruta-catalogo');
      if (idFoco) { const n = document.getElementById(idFoco); if (n) n.focus(); }
    };

    const pintar = () => {
      pintarCabeza();
      aside.innerHTML = '';
      aside.append(el('div', { class: 'filtros__cabeza' }, el('h2', { id: 'filtros-titulo', text: 'Filtros' })), formularioFiltros(est, 'f', cambiar));
      if (dialogo && dialogo.open) {
        const cuerpoD = dialogo.querySelector('.panel-filtros__cuerpo');
        cuerpoD.innerHTML = ''; cuerpoD.append(formularioFiltros(est, 'fm', cambiar));
      }
      const res = ordenar(filtrar(est), est.orden, !!est.q);
      resultados.innerHTML = '';
      const activos = est.cat.length + est.marca.length + est.precio.length + est.disp.length + est.promo.length + Object.values(est.tec).reduce((s, v) => s + v.length, 0) + (est.q ? 1 : 0);
      const barra = el('div', { class: 'barra-catalogo' });
      barra.append(el('p', { class: 'barra-catalogo__conteo', id: 'conteo', role: 'status', 'aria-live': 'polite', text: `${res.length} ${res.length === 1 ? 'producto encontrado' : 'productos encontrados'}` }));
      const btnF = el('button', { type: 'button', class: 'boton boton--borde boton-filtros', id: 'abrir-filtros', html: `${K.icono('filtro')} Filtros${activos ? ` (${activos})` : ''}` });
      btnF.addEventListener('click', abrirDialogo);
      const sel = el('select', { id: 'orden' });
      ORDENES.forEach(([v, t]) => sel.append(el('option', { value: v, selected: v === est.orden, text: t })));
      sel.addEventListener('change', () => { est.orden = sel.value; actualizar('orden'); });
      barra.append(btnF, el('label', { for: 'orden' }, 'Ordenar por', sel));
      resultados.append(barra);

      // Chips de filtros activos
      const chips = el('div', { class: 'chips', 'aria-label': 'Filtros activos' });
      const chip = (texto, quitar) => {
        const b = el('button', { type: 'button', class: 'chip', 'aria-label': `Quitar filtro: ${texto}`, html: `${esc(texto)} ${K.icono('cerrar')}` });
        b.addEventListener('click', () => { quitar(); actualizar(); const c = K.$('#conteo'); if (c) c.setAttribute('tabindex', '-1'), c.focus(); });
        chips.append(b);
      };
      if (est.q) chip(`Búsqueda: ${est.q}`, () => { est.q = ''; const b = K.$('#buscar'); if (b) b.value = ''; });
      est.cat.forEach((c) => chip((D.categoria(c) || {}).nombre || c, () => { est.cat = est.cat.filter((x) => x !== c); est.tec = {}; }));
      est.marca.forEach((m) => chip(m, () => { est.marca = est.marca.filter((x) => x !== m); }));
      const rangos = K.datos.ajustes().config.rangosPrecio;
      est.precio.forEach((r) => chip((rangos.find((x) => x.id === r) || {}).etiqueta || r, () => { est.precio = est.precio.filter((x) => x !== r); }));
      est.disp.forEach((d) => chip((DISP.find((x) => x[0] === d) || [])[1] || d, () => { est.disp = est.disp.filter((x) => x !== d); }));
      if (est.promo.length) chip('En oferta', () => { est.promo = []; });
      Object.entries(est.tec).forEach(([k, vals]) => vals.forEach((v) => {
        const s = (D.categoria(est.cat[0]).specs || []).find((x) => x.clave === k);
        chip(`${s ? s.etiqueta : k}: ${v}`, () => { est.tec[k] = est.tec[k].filter((x) => x !== v); });
      }));
      if (activos > 1) {
        const limpiar = el('button', { type: 'button', class: 'enlace', text: 'Limpiar todos los filtros' });
        limpiar.addEventListener('click', () => { est = { q: '', cat: [], marca: [], precio: [], disp: [], promo: [], orden: est.orden, tec: {} }; const b = K.$('#buscar'); if (b) b.value = ''; actualizar('conteo'); });
        chips.append(limpiar);
      }
      if (activos) resultados.append(chips);

      if (!res.length) {
        const limpiarB = el('button', { type: 'button', class: 'boton boton--primario', text: 'Limpiar filtros' });
        limpiarB.addEventListener('click', () => { est = { q: '', cat: [], marca: [], precio: [], disp: [], promo: [], orden: 'relevancia', tec: {} }; const b = K.$('#buscar'); if (b) b.value = ''; actualizar(); });
        resultados.append(U.vacio({ icono: 'buscar', titulo: 'No encontramos productos con esos filtros', texto: est.q ? `Revisa cómo escribiste «${est.q}» o prueba con una marca o característica, por ejemplo «OLED», «RAM» o «Bluetooth».` : 'Quita algún filtro o combina otros para ver más resultados.', acciones: [limpiarB, el('a', { class: 'boton boton--borde', href: '#/', text: 'Volver al inicio' })] }));
      } else resultados.append(U.rejilla(res, 'rejilla'));
    };

    const abrirDialogo = () => {
      if (!dialogo) {
        dialogo = el('dialog', { class: 'panel-filtros', 'aria-labelledby': 'filtros-m-titulo' });
        dialogo.innerHTML = `<div class="menu-movil__cabeza"><h2 id="filtros-m-titulo">Filtros</h2><button class="icono-boton" type="button" data-cerrar aria-label="Cerrar filtros">${K.icono('cerrar')}</button></div><div class="panel-filtros__cuerpo"></div><div class="panel-filtros__pie"><button type="button" class="boton boton--borde" data-limpiar>Limpiar</button><button type="button" class="boton boton--primario" data-cerrar>Ver resultados</button></div>`;
        dialogo.addEventListener('click', (e) => {
          if (e.target === dialogo || e.target.closest('[data-cerrar]')) dialogo.close();
          if (e.target.closest('[data-limpiar]')) { est = { q: est.q, cat: [], marca: [], precio: [], disp: [], promo: [], orden: est.orden, tec: {} }; actualizar(); }
        });
        dialogo.addEventListener('close', () => { const b = K.$('#abrir-filtros'); if (b) b.focus(); });
        raiz.append(dialogo);
      }
      dialogo.showModal();
      pintar();
      const pie = dialogo.querySelector('.panel-filtros__pie .boton--primario');
      pie.textContent = `Ver ${filtrar(est).length} resultados`;
    };
    actualizarDialogo = () => { if (dialogo && dialogo.open) dialogo.querySelector('.panel-filtros__pie .boton--primario').textContent = `Ver ${filtrar(est).length} resultados`; };

    pintar();
    const unica = est.cat.length === 1 ? D.categoria(est.cat[0]) : null;
    return { titulo: unica ? unica.nombre : est.q ? `Buscar: ${est.q}` : 'Catálogo', nodo: raiz };
  };

  /* =================== PRODUCTO =================== */
  V.producto = (params, id) => {
    const p = D.producto(id);
    if (!p) return V.noEncontrado('El producto que buscas no existe o ya no está publicado.');
    const cat = D.categoria(p.categoria);
    const d = D.disponibilidad(p);
    let sel = D.seleccionPorDefecto(p);
    let vista = 'principal';
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], [cat.nombre, `#/categoria/${cat.id}`], [D.nombreCompleto(p)]]));

    const det = el('div', { class: 'detalle' });
    const galeria = el('div', { class: 'galeria' });
    const principal = el('div', { class: 'galeria__principal', style: `--tono:${cat.tono}` });
    const minis = el('div', { class: 'galeria__miniaturas', role: 'group', 'aria-label': 'Vistas del producto' });
    const pintarGaleria = () => {
      const color = D.colorSeleccionado(p, sel);
      principal.innerHTML = K.ilustrar(p, { color, vista, etiqueta: `${D.nombreCompleto(p)}${sel.color ? ', color ' + sel.color : ''}${vista === 'detalle' ? ' (vista de detalle)' : ''}` }) + `<span class="galeria__sku">${esc(p.id)}</span>`;
      minis.innerHTML = '';
      [['principal', 'Vista general'], ['detalle', 'Vista de detalle']].forEach(([v, t]) => {
        const b = el('button', { type: 'button', 'aria-pressed': vista === v, 'aria-label': t, html: K.ilustrar(p, { color, vista: v, etiqueta: '' }).replace('role="img"', 'aria-hidden="true"') });
        b.addEventListener('click', () => { vista = v; pintarGaleria(); minis.querySelector(`[aria-label="${t}"]`).focus(); });
        minis.append(b);
      });
    };
    galeria.append(principal, minis);

    const compra = el('div', { class: 'compra' });
    const pct = K.descuentoPct(p.precio, p.precioAnterior);
    compra.innerHTML = `<a class="compra__marca" href="#/catalogo?marca=${encodeURIComponent(p.marca)}">${esc(p.marca)}</a>
      <h1 tabindex="-1">${esc(D.nombreCompleto(p))}</h1>
      <div class="tarjeta__insignias" style="position:static;max-width:none">${U.insignias(p)}${(p.etiquetas || []).includes('destacado') ? '<span class="insignia">Destacado</span>' : ''}</div>
      <div class="compra__precio" id="det-precio"></div>
      <p class="compra__ahorro" id="det-ahorro"></p>
      <p class="compra__resumen">${esc(p.descripcion)}</p>
      <dl class="compra__claves">${cat.specs.filter((s) => p.specs[s.clave]).slice(0, 4).map((s) => `<div><dt>${esc(s.etiqueta)}</dt><dd>${esc(p.specs[s.clave])}</dd></div>`).join('')}</dl>`;
    const pintarPrecio = () => {
      const unit = D.precioUnitario(p, sel);
      K.$('#det-precio', compra).innerHTML = `<span class="precio__actual">${K.pesos(unit)}</span>${pct ? `<span class="precio__anterior"><span class="sr-only">Antes: </span>${K.pesos(p.precioAnterior + (unit - p.precio))}</span><span class="precio__desc">-${pct}%</span>` : ''}`;
      K.$('#det-ahorro', compra).textContent = pct ? `Ahorras ${K.pesos(p.precioAnterior - p.precio)} (precio de demostración). IVA incluido.` : 'IVA incluido (precio de demostración).';
    };
    (p.variantes || []).forEach((v) => {
      const fs = el('fieldset', { class: 'variante' });
      const leyenda = el('legend', {}, `${v.etiqueta}: `, el('span', { text: sel[v.clave] }));
      fs.append(leyenda);
      const ops = el('div', { class: 'variante__opciones' });
      v.opciones.forEach((o, i) => {
        const id = `var-${v.clave}-${i}`;
        const input = el('input', { type: 'radio', name: `var-${v.clave}`, id, value: o.valor, checked: sel[v.clave] === o.valor });
        input.addEventListener('change', () => { sel[v.clave] = o.valor; leyenda.lastChild.textContent = o.valor; pintarPrecio(); pintarGaleria(); });
        ops.append(el('label', { class: 'pastilla', for: id }, input, el('span', { html: `${o.color ? `<i style="--c:${esc(o.color)}" aria-hidden="true"></i>` : ''}${esc(o.valor)}${o.extra ? ` <small>+${K.pesos(o.extra)}</small>` : ''}` })));
      });
      fs.append(ops); compra.append(fs);
    });
    const disp = el('p', { html: U.disponibilidad(p) + (d.estado !== 'agotado' ? ` <span class="campo__ayuda" style="display:inline">· ${d.unidades} en existencias de demostración</span>` : '') });
    compra.append(disp);
    const fila = el('div', { class: 'compra__fila' });
    const maxInicial = () => Math.max(1, T.maximoPara(p.id, null));
    const cant = U.cantidad({ valor: 1, max: maxInicial(), etiqueta: 'Cantidad' });
    const error = el('p', { class: 'compra__error', role: 'alert' });
    const agregar = el('button', { type: 'button', class: 'boton boton--primario', disabled: d.estado === 'agotado', html: `${K.icono('carrito')} ${d.estado === 'agotado' ? 'Agotado' : 'Agregar al carrito'}` });
    agregar.addEventListener('click', () => {
      const r = T.agregar(p.id, sel, cant.valor());
      error.textContent = r.ok ? '' : r.msg;
      if (r.ok) K.avisar(r.msg, { accion: { href: '#/carrito', texto: 'Ver carrito' } });
      cant.fijarMax(maxInicial());
    });
    if (d.estado !== 'agotado') fila.append(cant);
    fila.append(agregar);
    const sec = el('div', { class: 'compra__secundarias' });
    sec.innerHTML = `<button type="button" class="boton boton--borde" data-accion="favorito" data-id="${esc(p.id)}" aria-pressed="${T.esFavorito(p.id)}">${K.icono('corazon', 'icono-relleno')}<span data-texto>${T.esFavorito(p.id) ? 'En favoritos' : 'Agregar a favoritos'}</span></button>
      <button type="button" class="boton boton--borde" data-accion="comparar" data-id="${esc(p.id)}" aria-pressed="${T.enComparacion(p.id)}">${K.icono('comparar')}<span data-texto>${T.enComparacion(p.id) ? 'En comparación' : 'Comparar'}</span></button>`;
    const A = D.ajustes();
    const gar = el('ul', { class: 'compra__garantias' });
    [['camion', `Envío estándar gratis desde ${K.pesos(A.config.envioGratisDesde)} (ejemplo).`], ['escudo', 'Garantía legal según la Ley 1480 de 2011.'], ['cambio', `${A.config.diasCambio} días para cambios (política de ejemplo).`]]
      .forEach(([i, t]) => gar.append(el('li', { html: `${K.icono(i)}<span>${esc(t)}</span>` })));
    compra.append(fila, error, sec, gar);
    det.append(galeria, compra);
    raiz.append(det);

    // Pestañas
    const tabs = el('div', { class: 'pestanas' });
    const listaT = el('div', { class: 'pestanas__lista', role: 'tablist', 'aria-label': 'Información del producto' });
    const paneles = [
      ['desc', 'Descripción', `<p>${esc(p.descripcion)}</p><h3>Características principales</h3><ul class="lista-check">${(p.caracteristicas || []).map((c) => `<li>${K.icono('check')}<span>${esc(c)}</span></li>`).join('')}</ul>`],
      ['specs', 'Especificaciones técnicas', `<table class="tabla-specs"><caption class="sr-only">Especificaciones de ${esc(D.nombreCompleto(p))}</caption><tbody>
        <tr><th scope="row">Marca</th><td>${esc(p.marca)}</td></tr><tr><th scope="row">Referencia</th><td>${esc(p.id)}</td></tr>
        ${cat.specs.filter((s) => p.specs[s.clave]).map((s) => `<tr><th scope="row">${esc(s.etiqueta)}</th><td>${esc(p.specs[s.clave])}</td></tr>`).join('')}
        ${(p.variantes || []).map((v) => `<tr><th scope="row">${esc(v.etiqueta)} disponibles</th><td>${v.opciones.map((o) => esc(o.valor)).join(', ')}</td></tr>`).join('')}
      </tbody></table><p class="campo__ayuda" style="margin-top:12px">Ficha técnica de un producto ficticio, solo con fines de demostración.</p>`],
      ['extra', 'Envío, cambios y garantía', `<ul class="lista-check">${A.config.metodosEntrega.map((m) => `<li>${K.icono('camion')}<span><strong>${esc(m.nombre)}:</strong> ${esc(m.detalle)} · ${m.costo ? K.pesos(m.costo) : 'sin costo'}${m.gratisConUmbral ? ` (gratis desde ${K.pesos(A.config.envioGratisDesde)})` : ''}</span></li>`).join('')}</ul>
        <p style="margin-top:14px">Cambios durante ${A.config.diasCambio} días y derecho de retracto de 5 días hábiles. Garantía legal según la Ley 1480 de 2011. <a href="#/info/garantias">Ver garantías</a> · <a href="#/info/cambios">Cambios y devoluciones</a>.</p>`]
    ];
    const botones = [];
    paneles.forEach(([idT, t, html], i) => {
      const b = el('button', { type: 'button', role: 'tab', id: `tab-${idT}`, 'aria-controls': `panel-${idT}`, 'aria-selected': i === 0, tabindex: i === 0 ? '0' : '-1', text: t });
      botones.push(b); listaT.append(b);
    });
    tabs.append(listaT);
    paneles.forEach(([idT, , html], i) => tabs.append(el('div', { class: 'pestanas__panel', role: 'tabpanel', id: `panel-${idT}`, 'aria-labelledby': `tab-${idT}`, tabindex: '0', hidden: i !== 0, html })));
    const activar = (i) => {
      botones.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; K.$(`#${b.getAttribute('aria-controls')}`, tabs).hidden = i !== j; });
      botones[i].focus();
    };
    botones.forEach((b, i) => {
      b.addEventListener('click', () => activar(i));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); activar((i + 1) % botones.length); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); activar((i - 1 + botones.length) % botones.length); }
        if (e.key === 'Home') { e.preventDefault(); activar(0); }
        if (e.key === 'End') { e.preventDefault(); activar(botones.length - 1); }
      });
    });
    raiz.append(tabs);

    const rel = D.productos().filter((x) => x.categoria === p.categoria && x.id !== p.id).sort((a, b) => Math.abs(a.precio - p.precio) - Math.abs(b.precio - p.precio)).slice(0, 4);
    if (rel.length) raiz.append(el('section', { class: 'seccion', style: 'padding-top:0', 'aria-labelledby': 'h-relacionados' }, el('div', { class: 'seccion__cabeza' }, el('h2', { id: 'h-relacionados', text: 'Productos relacionados' })), U.rejilla(rel)));
    pintarPrecio(); pintarGaleria();
    return { titulo: `${D.nombreCompleto(p)} · ${cat.nombre}`, nodo: raiz };
  };

  /* =================== COMPARADOR =================== */
  let soloDiferencias = false;
  V.comparar = () => {
    const prods = T.comparados();
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], ['Comparador']]));
    raiz.append(el('h1', { class: 'pagina-titulo', tabindex: '-1', text: 'Comparador de productos' }));
    raiz.append(el('p', { style: 'color:var(--texto-suave);max-width:46em', text: `Compara hasta ${T.MAX_COMPARAR} productos. Las especificaciones salen de la ficha de cada producto: si un dato no aplica, se indica.` }));
    if (!prods.length) {
      raiz.append(U.vacio({ icono: 'comparar', titulo: 'Aún no has elegido productos', texto: 'Usa el botón «Comparar» en cualquier producto del catálogo. Te sugerimos empezar con dos de la misma categoría.', acciones: [el('a', { class: 'boton boton--primario', href: '#/categoria/smartphones', text: 'Comparar smartphones' }), el('a', { class: 'boton boton--borde', href: '#/catalogo', text: 'Ir al catálogo' })] }));
      raiz.append(el('div', { style: 'height:48px' }));
      return { titulo: 'Comparador', nodo: raiz };
    }
    const cats = [...new Set(prods.map((p) => p.categoria))].map((c) => D.categoria(c));
    // Filas: generales + especificaciones (unión, en el orden de cada categoría)
    const filas = [];
    const general = [
      { etiqueta: 'Precio', valores: prods.map((p) => K.pesos(p.precio)), num: prods.map((p) => p.precio), mejor: 'menor' },
      { etiqueta: 'Descuento', valores: prods.map((p) => (K.descuentoPct(p.precio, p.precioAnterior) ? `${K.descuentoPct(p.precio, p.precioAnterior)} % (antes ${K.pesos(p.precioAnterior)})` : null)) },
      { etiqueta: 'Marca', valores: prods.map((p) => p.marca) },
      { etiqueta: 'Categoría', valores: prods.map((p) => D.categoria(p.categoria).nombre) },
      { etiqueta: 'Disponibilidad', valores: prods.map((p) => D.disponibilidad(p).texto) }
    ];
    const vistos = new Set();
    const specRows = [];
    cats.forEach((c) => c.specs.forEach((s) => {
      if (vistos.has(s.clave)) return;
      const valores = prods.map((p) => (p.specs || {})[s.clave] || null);
      if (valores.every((v) => v == null)) return;
      vistos.add(s.clave);
      specRows.push({ etiqueta: s.etiqueta, valores, num: s.num ? valores.map((v) => (v == null ? null : K.numeroSpec(v))) : null, mejor: s.mejor });
    }));
    const analizar = (f) => {
      const presentes = f.valores.filter((v) => v != null);
      const norm = presentes.map((v) => K.normalizar(v));
      f.igual = prods.length > 1 && presentes.length === prods.length && norm.every((v) => v === norm[0]);
      f.mejorIdx = [];
      if (f.num && f.mejor && prods.length > 1) {
        const nums = f.num.map((n, i) => (n == null || f.valores[i] == null ? null : n));
        const validos = nums.filter((n) => n != null);
        if (validos.length > 1 && new Set(validos).size > 1) {
          const best = f.mejor === 'mayor' ? Math.max(...validos) : Math.min(...validos);
          f.mejorIdx = nums.map((n, i) => (n === best ? i : -1)).filter((i) => i >= 0);
        }
      }
      return f;
    };
    general.forEach((f) => filas.push(analizar(f)));
    specRows.forEach((f) => filas.push(analizar(f)));

    // Resumen: compartidas y diferencias importantes
    if (prods.length > 1) {
      const res = el('div', { class: 'comparador-resumen' });
      const comp = specRows.filter((f) => f.igual);
      const dif = filas.filter((f) => f.mejorIdx.length && f.mejorIdx.length < prods.length);
      res.innerHTML = `<div><h2>${K.icono('check')} Características compartidas</h2>${comp.length ? `<ul>${comp.map((f) => `<li><strong>${esc(f.etiqueta)}:</strong> ${esc(f.valores[0])}</li>`).join('')}</ul>` : '<p>No comparten ninguna especificación con el mismo valor.</p>'}</div>
        <div><h2>${K.icono('grafica')} Diferencias importantes</h2>${dif.length ? `<ul>${dif.map((f) => `<li><strong>${f.etiqueta === 'Precio' ? 'Menor precio' : `${f.mejor === 'menor' ? 'Menor' : 'Mayor'} ${esc(f.etiqueta.charAt(0).toLowerCase() + f.etiqueta.slice(1))}`}:</strong> ${f.mejorIdx.map((i) => `${esc(D.nombreCompleto(prods[i]))} (${esc(f.valores[i])})`).join(', ')}</li>`).join('')}</ul>` : '<p>No hay diferencias medibles entre estos productos.</p>'}</div>`;
      raiz.append(res);
    }
    if (cats.length > 1) raiz.append(el('div', { class: 'nota nota--info', style: 'margin-bottom:14px', html: `${K.icono('info')}<p>Estás comparando productos de categorías distintas (${cats.map((c) => esc(c.nombre)).join(', ')}). Las especificaciones que no aplican a un producto aparecen como «No aplica».</p>` }));
    if (prods.length === 1) raiz.append(el('div', { class: 'nota nota--info', style: 'margin-bottom:14px', html: `${K.icono('info')}<p>Agrega al menos otro producto para ver diferencias.</p>` }));

    const opciones = el('div', { class: 'comparador-opciones' });
    const chk = el('input', { type: 'checkbox', id: 'solo-dif', checked: soloDiferencias });
    chk.addEventListener('change', () => { soloDiferencias = chk.checked; K.$$('.fila-igual', raiz).forEach((tr) => { tr.hidden = soloDiferencias; }); });
    const limpiar = el('button', { type: 'button', class: 'boton boton--peligro boton--chico', html: `${K.icono('basura')} Limpiar comparación` });
    limpiar.addEventListener('click', () => { T.limpiarComparar(); K.avisar('Comparación vacía.'); });
    opciones.append(el('label', { class: 'casilla', for: 'solo-dif', style: 'margin:0' }, chk, el('span', { text: 'Mostrar solo diferencias' })), el('span', { style: 'flex:1' }),
      prods.length < T.MAX_COMPARAR ? el('a', { class: 'boton boton--borde boton--chico', href: `#/categoria/${prods[0].categoria}`, html: `${K.icono('mas')} Agregar producto (${prods.length}/${T.MAX_COMPARAR})` }) : null, limpiar);
    raiz.append(opciones);

    const caja = el('div', { class: 'tabla-comparar-caja', role: 'region', 'aria-label': 'Tabla de comparación', tabindex: '0' });
    const tabla = el('table', { class: 'tabla-comparar' });
    tabla.innerHTML = `<caption class="sr-only">Comparación de ${prods.length} productos</caption>
      <thead><tr><th scope="col"><span class="sr-only">Característica</span></th>${prods.map((p) => `<th scope="col"><div class="comparar-prod">
        <div class="comparar-prod__img" style="background:${esc(D.categoria(p.categoria).tono)}" aria-hidden="true">${K.ilustrar(p)}</div>
        <a href="${U.url(p)}">${esc(D.nombreCompleto(p))}</a>
        <button type="button" class="boton boton--fantasma boton--chico" data-accion="comparar" data-id="${esc(p.id)}" aria-label="Quitar ${esc(D.nombreCompleto(p))} de la comparación">${K.icono('cerrar')} Quitar</button>
        <button type="button" class="boton boton--oscuro boton--chico" data-accion="agregar" data-id="${esc(p.id)}" ${D.disponibilidad(p).estado === 'agotado' ? 'disabled' : ''}>${K.icono('carrito')} Agregar</button>
      </div></th>`).join('')}</tr></thead>`;
    const tbody = el('tbody');
    const grupoFila = (t) => tbody.append(el('tr', { class: 'fila-grupo' }, el('th', { scope: 'colgroup', colspan: prods.length + 1, text: t })));
    const pintarFila = (f) => {
      const tr = el('tr', { class: prods.length > 1 ? (f.igual ? 'fila-igual' : 'fila-distinta') : '', hidden: soloDiferencias && f.igual });
      tr.append(el('th', { scope: 'row', text: f.etiqueta }));
      f.valores.forEach((v, i) => {
        const mejor = f.mejorIdx.includes(i) && f.mejorIdx.length < prods.length;
        tr.append(el('td', { class: v == null ? 'celda-na' : mejor ? 'celda-mejor' : '', html: v == null ? 'No aplica' : mejor ? `<strong>${esc(v)}</strong>` : esc(v) }));
      });
      tbody.append(tr);
    };
    grupoFila('General'); general.forEach(pintarFila);
    grupoFila('Especificaciones técnicas'); specRows.forEach(pintarFila);
    tabla.append(tbody); caja.append(tabla); raiz.append(caja);
    return { titulo: 'Comparador', nodo: raiz };
  };

  /* =================== FAVORITOS =================== */
  V.favoritos = () => {
    const favs = T.favoritos();
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], ['Favoritos']]), el('h1', { class: 'pagina-titulo', tabindex: '-1', text: 'Tus favoritos' }));
    if (!favs.length) {
      raiz.append(el('p', { style: 'color:var(--texto-suave)', text: 'Se guardan en este navegador.' }), U.vacio({ icono: 'corazon', titulo: 'Todavía no tienes favoritos', texto: 'Toca el corazón de cualquier producto para guardarlo aquí y decidir después.', acciones: [el('a', { class: 'boton boton--primario', href: '#/catalogo', text: 'Explorar productos' })] }));
    } else {
      const barra = el('div', { class: 'barra-catalogo' }, el('p', { class: 'barra-catalogo__conteo', text: `${favs.length} producto${favs.length === 1 ? '' : 's'} guardado${favs.length === 1 ? '' : 's'} en este navegador` }));
      const comparar = el('button', { type: 'button', class: 'boton boton--borde boton--chico', html: `${K.icono('comparar')} Comparar favoritos` });
      comparar.addEventListener('click', () => {
        T.limpiarComparar(); favs.slice(0, 4).forEach((p) => T.alternarComparar(p.id));
        location.hash = '#/comparar';
      });
      const vaciar = el('button', { type: 'button', class: 'boton boton--peligro boton--chico', html: `${K.icono('basura')} Vaciar favoritos` });
      vaciar.addEventListener('click', () => {
        if (vaciar.dataset.confirmar !== '1') { vaciar.dataset.confirmar = '1'; vaciar.lastChild.textContent = ' ¿Seguro? Toca de nuevo'; return; }
        favs.forEach((p) => T.alternarFavorito(p.id)); K.avisar('Favoritos vaciados.');
      });
      if (favs.length > 1) barra.append(comparar);
      barra.append(vaciar);
      raiz.append(barra, U.rejilla(favs, 'rejilla rejilla--4'));
    }
    raiz.append(el('div', { style: 'height:48px' }));
    return { titulo: 'Favoritos', nodo: raiz };
  };

  /* =================== CARRITO =================== */
  V.carrito = () => {
    const ls = T.lineas();
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], ['Carrito']]), el('h1', { class: 'pagina-titulo', tabindex: '-1', text: 'Tu carrito' }));
    if (!ls.length) {
      raiz.append(U.vacio({ icono: 'carrito', titulo: 'Tu carrito está vacío', texto: 'Agrega productos desde el catálogo o desde tus favoritos.', acciones: [el('a', { class: 'boton boton--primario', href: '#/catalogo', text: 'Ver productos' }), T.favoritos().length ? el('a', { class: 'boton boton--borde', href: '#/favoritos', text: 'Ir a favoritos' }) : null] }), el('div', { style: 'height:48px' }));
      return { titulo: 'Carrito', nodo: raiz };
    }
    const cont = el('div', { class: 'carrito' });
    const lista = el('ul', { class: 'lineas', 'aria-label': 'Productos en el carrito' });
    ls.forEach((l, i) => {
      const max = T.maximoPara(l.id, l.clave);
      const li = el('li', { class: 'linea' });
      li.innerHTML = `<div class="linea__img" aria-hidden="true">${K.ilustrar(l.p, { color: D.colorSeleccionado(l.p, l.sel) })}</div>
        <div class="linea__info"><a href="${U.url(l.p)}">${esc(D.nombreCompleto(l.p))}</a>
          ${(l.p.variantes || []).length ? `<small>${esc(D.textoSeleccion(l.p, l.sel))}</small>` : ''}
          <small>${K.pesos(l.unitario)} c/u${l.ahorro ? ` · ahorras ${K.pesos(l.ahorro)}` : ''}</small>
          ${max <= l.cant ? `<p class="linea__aviso">Llegaste al máximo disponible (${l.cant}).</p>` : ''}</div>`;
      const ctr = el('div', { class: 'linea__controles' });
      const cant = U.cantidad({ valor: l.cant, max: Math.max(1, max), chica: true, etiqueta: `Cantidad de ${D.nombreCompleto(l.p)}`, alCambiar: (v) => { const r = T.cambiar(l.clave, v); if (!r.ok && r.msg) K.avisar(r.msg, { tipo: 'error' }); } });
      cant.querySelector('input').id = `cant-${i}`;
      cant.querySelectorAll('button')[0].id = `menos-${i}`;
      cant.querySelectorAll('button')[1].id = `mas-${i}`;
      const quitar = el('button', { type: 'button', class: 'boton boton--fantasma boton--chico', id: `quitar-${i}`, html: `${K.icono('basura')} Quitar`, 'aria-label': `Quitar ${D.nombreCompleto(l.p)} del carrito` });
      quitar.addEventListener('click', () => { const r = T.quitar(l.clave); K.avisar(r.msg); });
      ctr.append(el('span', { class: 'linea__total', text: K.pesos(l.total) }), cant, quitar);
      li.append(ctr);
      lista.append(li);
    });
    const izq = el('div', {}, lista);
    const vaciar = el('button', { type: 'button', class: 'boton boton--fantasma boton--chico', id: 'vaciar', style: 'margin-top:10px', html: `${K.icono('basura')} Vaciar carrito` });
    vaciar.addEventListener('click', () => {
      if (vaciar.dataset.confirmar !== '1') { vaciar.dataset.confirmar = '1'; vaciar.lastChild.textContent = ' ¿Vaciar todo? Toca de nuevo'; return; }
      T.vaciar(); K.avisar('Carrito vacío.');
    });
    izq.append(vaciar);
    cont.append(izq, resumenCompra({ conCupon: true, boton: true }));
    raiz.append(cont);
    return { titulo: 'Carrito', nodo: raiz };
  };

  // Resumen de compra (carrito y checkout)
  function resumenCompra({ conCupon, boton, metodo = 'estandar', items = false }) {
    const t = T.totales(metodo);
    const cfg = D.ajustes().config;
    const aside = el('aside', { class: 'resumen', 'aria-labelledby': 'resumen-titulo' });
    aside.append(el('h2', { id: 'resumen-titulo', text: 'Resumen de compra' }));
    if (items) {
      const ul = el('ul', { class: 'resumen-items' });
      T.lineas().forEach((l) => ul.append(el('li', { html: `<span class="mini" aria-hidden="true">${K.ilustrar(l.p, { color: D.colorSeleccionado(l.p, l.sel) })}<b>${l.cant}</b></span><span>${esc(D.nombreCompleto(l.p))}<small>${l.cant} × ${K.pesos(l.unitario)}${(l.p.variantes || []).length ? ' · ' + esc(D.textoSeleccion(l.p, l.sel)) : ''}</small></span><strong>${K.pesos(l.total)}</strong>` })));
      aside.append(ul);
    }
    if (t.metodo.gratisConUmbral) {
      const pct = Math.min(100, Math.round(((cfg.envioGratisDesde - t.faltaGratis) * 100) / cfg.envioGratisDesde));
      aside.append(el('div', { class: 'envio-gratis', html: `${t.envioGratis ? '<strong>¡Tienes envío estándar gratis!</strong>' : `Te faltan <strong>${K.pesos(t.faltaGratis)}</strong> para el envío estándar gratis.`}<div class="envio-gratis__barra" role="progressbar" aria-label="Avance hacia el envío gratis" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>` }));
    }
    const dl = el('dl');
    dl.innerHTML = `<div><dt>Subtotal (${t.unidades} unidad${t.unidades === 1 ? '' : 'es'})</dt><dd>${K.pesos(t.subtotal)}</dd></div>
      ${t.ahorro ? `<div><dt>Ahorro en ofertas (ya incluido)</dt><dd>${K.pesos(t.ahorro)}</dd></div>` : ''}
      ${t.cuponAplica ? `<div class="resumen__descuento"><dt>Cupón ${esc(t.cupon.codigo)}</dt><dd>−${K.pesos(t.descuento)}</dd></div>` : ''}
      <div><dt>Envío (${esc(t.metodo.nombre.toLowerCase())})</dt><dd>${t.envio ? K.pesos(t.envio) : 'Gratis'}</dd></div>
      <div class="resumen__total"><dt>Total</dt><dd>${K.pesos(t.total)}</dd></div>`;
    aside.append(dl);
    if (conCupon) {
      if (t.cupon) {
        const q = el('button', { type: 'button', class: 'enlace', id: 'quitar-cupon', text: 'Quitar' });
        q.addEventListener('click', () => { T.quitarCupon(); K.avisar('Cupón retirado.'); });
        aside.append(el('div', { class: 'cupon__activo' }, el('span', { html: `Cupón <strong>${esc(t.cupon.codigo)}</strong>${t.cuponAplica ? ' aplicado' : `: ${esc(t.cuponMotivo)}`}` }), q));
      } else {
        const form = el('form', { class: 'cupon', novalidate: true });
        const inp = el('input', { id: 'cupon', placeholder: 'Cupón de ejemplo', 'aria-label': 'Código de cupón', 'aria-describedby': 'cupon-msg', maxlength: 20 });
        const msg = el('p', { class: 'cupon__msg', id: 'cupon-msg', role: 'status' });
        form.append(inp, el('button', { type: 'submit', class: 'boton boton--borde boton--chico', text: 'Aplicar' }));
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!inp.value.trim()) { msg.className = 'cupon__msg cupon__msg--error'; msg.textContent = 'Escribe un código.'; inp.focus(); return; }
          const r = T.aplicarCupon(inp.value);
          if (!r.ok) { msg.className = 'cupon__msg cupon__msg--error'; msg.textContent = r.msg; inp.setAttribute('aria-invalid', 'true'); inp.focus(); } else K.avisar(r.msg);
        });
        aside.append(form, msg, el('p', { class: 'resumen__nota', text: `Cupones de prueba: ${cfg.cupones.map((c) => c.codigo).join(' y ')}.` }));
      }
    }
    if (boton) aside.append(el('a', { class: 'boton boton--primario boton--bloque', href: '#/checkout', id: 'ir-checkout', style: 'margin-top:14px', html: `Continuar con la compra ${K.icono('flecha')}` }));
    aside.append(el('p', { class: 'resumen__nota', text: 'Precios de demostración con IVA incluido. No se realiza ningún cobro.' }));
    return aside;
  }
  K.resumenCompra = resumenCompra;

  /* =================== PERFIL DEMO =================== */
  V.perfil = () => {
    const pedidos = T.pedidos().filter((p) => !p.ejemplo);
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], ['Perfil de demostración']]), el('h1', { class: 'pagina-titulo', tabindex: '-1', text: 'Perfil de demostración' }));
    const cuerpo = el('div', { class: 'info__cuerpo', style: 'margin-bottom:48px' });
    cuerpo.append(el('div', { class: 'nota', html: `${K.icono('info')}<p>Esta tienda no tiene cuentas de usuario. Aquí ves lo que este navegador guardó durante la demostración. No se sincroniza con otros dispositivos ni se envía a ningún servidor.</p>` }));
    const datos = el('div', { class: 'perfil-datos' });
    datos.innerHTML = `<a href="#/carrito"><strong>${T.unidades()}</strong>unidades en el carrito</a><a href="#/favoritos"><strong>${T.favoritos().length}</strong>favoritos</a><a href="#/comparar"><strong>${T.comparados().length}</strong>en comparación</a><div><strong>${pedidos.length}</strong>compras de demostración</div>`;
    cuerpo.append(datos, el('h2', { text: 'Compras de demostración en este navegador' }));
    if (!pedidos.length) cuerpo.append(el('p', { style: 'color:var(--texto-suave)', text: 'Aún no has terminado ninguna compra de demostración.' }));
    pedidos.forEach((p) => cuerpo.append(el('div', { class: 'pedido-mini', html: `<span><strong>${esc(p.numero)}</strong> <small>· ${new Date(p.fecha).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</small><br><small>${p.items.map((i) => `${i.cantidad} × ${esc(i.nombre)}`).join(', ')}</small></span><strong>${K.pesos(p.total)}</strong>` })));
    const borrar = el('button', { type: 'button', class: 'boton boton--peligro', id: 'borrar-datos', style: 'margin-top:18px', html: `${K.icono('basura')} Borrar mis datos de demostración` });
    borrar.addEventListener('click', () => {
      if (borrar.dataset.confirmar !== '1') { borrar.dataset.confirmar = '1'; borrar.lastChild.textContent = ' Confirmar: borrar carrito, favoritos, comparación y compras'; return; }
      T.borrarDatosLocales(); K.avisar('Datos de demostración borrados de este navegador.'); K.app.render(true);
    });
    cuerpo.append(borrar);
    raiz.append(cuerpo);
    return { titulo: 'Perfil de demostración', nodo: raiz };
  };

  /* =================== INFORMACIÓN =================== */
  const PAGINAS = ['nosotros', 'contacto', 'preguntas', 'envios', 'cambios', 'garantias', 'privacidad', 'terminos'];
  V.info = (params, pagina) => {
    const c = K.contenido[pagina];
    if (!c) return V.noEncontrado('Esa página de información no existe.');
    const A = D.ajustes(), m = A.marca;
    const rep = (s) => esc(s).replace(/\{(\w+)\}/g, (x, k) => esc({ marca: m.nombre, razonSocial: m.legal.razonSocial, nit: m.legal.nit, ciudad: m.ciudad, correo: m.contacto.correo, telefono: m.contacto.telefono, direccion: m.contacto.direccion, horario: m.contacto.horario, diasCambio: A.config.diasCambio, envioGratis: K.pesos(A.config.envioGratisDesde) }[k] ?? x));
    const raiz = el('div', { class: 'contenedor' });
    raiz.append(U.migas([['Inicio', '#/'], [c.titulo]]));
    const info = el('div', { class: 'info' });
    const menu = el('nav', { class: 'info__menu', 'aria-label': 'Páginas de información' });
    PAGINAS.forEach((pg) => menu.append(el('a', { href: `#/info/${pg}`, 'aria-current': pg === pagina ? 'page' : null, text: K.contenido[pg].titulo })));
    const cuerpo = el('article', { class: 'info__cuerpo' });
    cuerpo.append(el('span', { class: 'etiqueta-demo', text: 'Contenido de ejemplo' }), el('h1', { class: 'pagina-titulo', tabindex: '-1', text: c.titulo }), el('p', { style: 'color:var(--texto-suave)', text: c.resumen }));
    cuerpo.append(el('div', { class: 'nota', html: `${K.icono('info')}<p>Texto modelo para la demostración. Debe revisarse y adaptarse jurídica y comercialmente antes de usarlo con un cliente real.</p>` }));
    (c.bloques || []).forEach((b) => { cuerpo.append(el('h2', { html: rep(b.h) })); b.p.forEach((t) => cuerpo.append(el('p', { html: rep(t) }))); });
    if (c.metodos) {
      const t = el('table', { class: 'tabla-simple' });
      t.innerHTML = `<caption class="sr-only">Métodos de entrega</caption><thead><tr><th scope="col">Método</th><th scope="col">Tiempo</th><th scope="col">Costo</th></tr></thead><tbody>${A.config.metodosEntrega.map((x) => `<tr><td>${esc(x.nombre)}</td><td>${esc(x.detalle)}</td><td>${x.costo ? K.pesos(x.costo) : 'Sin costo'}${x.gratisConUmbral ? ` (gratis desde ${K.pesos(A.config.envioGratisDesde)})` : ''}</td></tr>`).join('')}</tbody>`;
      cuerpo.append(el('h2', { text: 'Métodos y costos' }), t);
    }
    if (c.faq) {
      const faq = el('div', { class: 'faq' });
      c.faq.forEach(([q, r]) => faq.append(el('details', {}, el('summary', { html: rep(q) }), el('p', { html: rep(r) }))));
      cuerpo.append(faq);
    }
    if (c.formulario) {
      const form = el('form', { class: 'campos', novalidate: true, style: 'margin-top:18px', 'aria-labelledby': 'contacto-form-t' });
      form.innerHTML = `<h2 id="contacto-form-t" style="margin:0">Escríbenos</h2>
        <div class="campos campos--2">
          <div class="campo"><label for="ct-nombre">Nombre</label><input id="ct-nombre" autocomplete="name" aria-describedby="ct-nombre-e"><p class="campo__error" id="ct-nombre-e"></p></div>
          <div class="campo"><label for="ct-correo">Correo</label><input id="ct-correo" type="email" autocomplete="email" aria-describedby="ct-correo-e"><p class="campo__error" id="ct-correo-e"></p></div>
        </div>
        <div class="campo"><label for="ct-mensaje">Mensaje</label><textarea id="ct-mensaje" maxlength="800" aria-describedby="ct-mensaje-e"></textarea><p class="campo__error" id="ct-mensaje-e"></p></div>
        <div><button class="boton boton--primario" type="submit">Enviar mensaje</button></div>
        <p class="nota nota--info" id="ct-resultado" role="status" hidden></p>`;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const reglas = [['ct-nombre', (v) => v.trim().length >= 2, 'Escribe tu nombre.'], ['ct-correo', K.validar.correo, 'Escribe un correo válido.'], ['ct-mensaje', (v) => v.trim().length >= 10, 'Escribe un mensaje de al menos 10 caracteres.']];
        let primero = null;
        reglas.forEach(([id, ok, msg]) => { const i = K.$('#' + id, form); const bien = ok(i.value); i.setAttribute('aria-invalid', !bien); K.$(`#${id}-e`, form).textContent = bien ? '' : msg; if (!bien && !primero) primero = i; });
        const r = K.$('#ct-resultado', form);
        if (primero) { r.hidden = true; primero.focus(); return; }
        r.hidden = false; r.textContent = 'Mensaje validado. Es una demostración: no se envió ni se guardó. En una tienda real se conectaría a un formulario o correo.';
        form.reset();
      });
      cuerpo.append(form);
    }
    info.append(menu, cuerpo);
    raiz.append(info);
    return { titulo: c.titulo, nodo: raiz };
  };
  V.paginasInfo = PAGINAS;

  /* =================== NO ENCONTRADO =================== */
  V.noEncontrado = (texto) => {
    const raiz = el('div', { class: 'contenedor', style: 'padding:40px 16px 60px' });
    const h = U.vacio({ icono: 'cubo', titulo: 'No encontramos esta página', texto: texto || 'Puede que el enlace esté mal escrito o que el contenido ya no exista.', acciones: [el('a', { class: 'boton boton--primario', href: '#/', text: 'Ir al inicio' }), el('a', { class: 'boton boton--borde', href: '#/catalogo', text: 'Ver catálogo' })] });
    h.querySelector('h2').outerHTML = '<h1 tabindex="-1" style="font-size:1.5rem">No encontramos esta página</h1>';
    raiz.append(h);
    return { titulo: 'Página no encontrada', nodo: raiz };
  };

  K.vistas = V;
})();
