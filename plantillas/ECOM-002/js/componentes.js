/* =====================================================================
   ECOM-002 · Componentes reutilizables de la tienda
   Tarjeta de producto, precio, disponibilidad, estados vacíos, migas y
   acciones comunes (favorito, comparar, agregar) por delegación de eventos.
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK, D = KUBIK.datos, T = KUBIK.tienda;
  const esc = K.esc;

  const ui = {
    url: (p) => `#/producto/${encodeURIComponent(p.id)}`,
    tono: (p) => (D.categoria(p.categoria) || {}).tono || '#F3F5FA',

    insignias(p) {
      const pct = K.descuentoPct(p.precio, p.precioAnterior);
      const lista = [];
      if (pct) lista.push(`<span class="insignia insignia--oferta">-${pct}%</span>`);
      (p.etiquetas || []).filter((e) => e !== 'oferta' && e !== 'destacado').slice(0, 1)
        .forEach((e) => lista.push(`<span class="insignia insignia--${esc(e)}">${esc(K.config.etiquetas[e] || e)}</span>`));
      return lista.join('');
    },

    precio(p, unitario) {
      const actual = unitario != null ? unitario : p.precio;
      const pct = K.descuentoPct(p.precio, p.precioAnterior);
      return `<div class="precio"><span class="precio__actual">${K.pesos(actual)}</span>${pct ? `<span class="sr-only">Antes:</span><span class="precio__anterior">${K.pesos(p.precioAnterior + (actual - p.precio))}</span><span class="precio__desc">Ahorras ${pct}%</span>` : ''}</div>`;
    },

    disponibilidad(p) {
      const d = D.disponibilidad(p);
      return `<span class="disponibilidad disponibilidad--${d.estado}">${esc(d.texto)}</span>`;
    },

    // Las 2-3 especificaciones más útiles para la tarjeta (las primeras de la categoría).
    specsCortas(p, n = 3) {
      const cat = D.categoria(p.categoria);
      if (!cat) return '';
      return cat.specs.filter((s) => p.specs && p.specs[s.clave] && s.clave !== 'tipo' && s.clave !== 'sistema').slice(0, n)
        .map((s) => `<span>${esc(String(p.specs[s.clave]).replace(/ \(.*\)$/, ''))}</span>`).join('');
    },

    tarjeta(p, opc = {}) {
      const d = D.disponibilidad(p);
      const fav = T.esFavorito(p.id), cmp = T.enComparacion(p.id);
      const nombre = esc(D.nombreCompleto(p));
      const li = K.el('li', { class: `tarjeta${d.estado === 'agotado' ? ' tarjeta--agotado' : ''}`, style: `--tono:${ui.tono(p)}` });
      li.innerHTML = `
        <div class="tarjeta__insignias">${ui.insignias(p)}</div>
        <button type="button" class="tarjeta__fav" data-accion="favorito" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Quitar de favoritos' : 'Agregar a favoritos'}: ${nombre}">${K.icono('corazon')}</button>
        <div class="tarjeta__visual" aria-hidden="true">${K.ilustrar(p)}</div>
        <div class="tarjeta__cuerpo">
          <span class="tarjeta__marca">${esc(p.marca)}</span>
          <h3 class="tarjeta__nombre"><a href="${ui.url(p)}">${nombre}</a></h3>
          ${opc.sinSpecs ? '' : `<div class="tarjeta__specs">${ui.specsCortas(p)}</div>`}
          ${ui.precio(p)}
          ${ui.disponibilidad(p)}
          <div class="tarjeta__acciones">
            <button type="button" class="boton boton--oscuro" data-accion="agregar" data-id="${esc(p.id)}" ${d.estado === 'agotado' ? 'disabled aria-disabled="true"' : ''} aria-label="Agregar al carrito: ${nombre}">${K.icono('carrito')}<span>${d.estado === 'agotado' ? 'Agotado' : 'Agregar'}</span></button>
            <button type="button" class="boton boton--borde boton-comparar" data-accion="comparar" data-id="${esc(p.id)}" aria-pressed="${cmp}" aria-label="${cmp ? 'Quitar de la comparación' : 'Comparar'}: ${nombre}" title="Comparar">${K.icono('comparar')}</button>
          </div>
        </div>`;
      return li;
    },

    rejilla(lista, clase = 'rejilla rejilla--4', opc) {
      const ul = K.el('ul', { class: clase });
      lista.forEach((p) => ul.append(ui.tarjeta(p, opc)));
      return ul;
    },

    vacio({ icono = 'buscar', titulo, texto, acciones = [] }) {
      return K.el('div', { class: 'vacio' },
        K.el('div', { class: 'vacio__icono', html: K.icono(icono) }),
        K.el('h2', { text: titulo }),
        texto ? K.el('p', { text: texto }) : null,
        K.el('div', { class: 'vacio__acciones' }, acciones));
    },

    migas(items) {
      const nav = K.el('nav', { 'aria-label': 'Ruta de navegación' });
      const ol = K.el('ol', { class: 'migas' });
      items.forEach(([texto, href], i) => ol.append(K.el('li', {}, href && i < items.length - 1 ? K.el('a', { href, text: texto }) : K.el('span', { 'aria-current': i === items.length - 1 ? 'page' : null, text: texto }))));
      nav.append(ol);
      return nav;
    },

    cantidad({ valor = 1, max = 10, etiqueta = 'Cantidad', chica = false, alCambiar }) {
      const caja = K.el('div', { class: `cantidad${chica ? ' cantidad--chica' : ''}`, role: 'group', 'aria-label': etiqueta });
      const menos = K.el('button', { type: 'button', 'aria-label': 'Disminuir cantidad', html: K.icono('menos') });
      const input = K.el('input', { type: 'number', inputmode: 'numeric', min: 1, max: Math.max(1, max), value: valor, 'aria-label': etiqueta });
      const mas = K.el('button', { type: 'button', 'aria-label': 'Aumentar cantidad', html: K.icono('mas') });
      const pintar = () => { const v = K.entero(input.value); menos.disabled = v <= 1; mas.disabled = v >= max; };
      const fijar = (v, origen) => {
        v = K.entero(v);
        if (!Number.isFinite(v) || v < 1) v = 1;
        if (v > max) { v = max; if (origen !== 'carga') K.avisar(`Máximo ${max} unidad${max === 1 ? '' : 'es'} disponible${max === 1 ? '' : 's'}.`, { tipo: 'error' }); }
        input.value = v; pintar();
        if (alCambiar && origen !== 'carga') alCambiar(v);
      };
      menos.addEventListener('click', () => fijar(K.entero(input.value) - 1));
      mas.addEventListener('click', () => fijar(K.entero(input.value) + 1));
      input.addEventListener('change', () => fijar(input.value));
      caja.append(menos, input, mas);
      caja.valor = () => K.entero(input.value);
      caja.fijarMax = (m) => { max = Math.max(1, m); input.max = max; fijar(input.value, 'carga'); };
      fijar(valor, 'carga');
      return caja;
    },

    // Actualiza en toda la página el estado de los botones de favorito y comparar.
    refrescarBotones() {
      K.$$('[data-accion="favorito"]').forEach((b) => {
        const on = T.esFavorito(b.dataset.id);
        b.setAttribute('aria-pressed', on);
        const p = D.producto(b.dataset.id);
        if (p && b.classList.contains('tarjeta__fav')) b.setAttribute('aria-label', `${on ? 'Quitar de favoritos' : 'Agregar a favoritos'}: ${D.nombreCompleto(p)}`);
        const txt = b.querySelector('[data-texto]'); if (txt) txt.textContent = on ? 'En favoritos' : 'Agregar a favoritos';
      });
      K.$$('[data-accion="comparar"]').forEach((b) => {
        const on = T.enComparacion(b.dataset.id);
        b.setAttribute('aria-pressed', on);
        const p = D.producto(b.dataset.id);
        if (p && b.classList.contains('boton-comparar')) b.setAttribute('aria-label', `${on ? 'Quitar de la comparación' : 'Comparar'}: ${D.nombreCompleto(p)}`);
        const txt = b.querySelector('[data-texto]'); if (txt) txt.textContent = on ? 'En comparación' : 'Comparar';
      });
    }
  };
  K.ui = ui;

  // Acciones por delegación (sirven en cualquier vista).
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-accion]');
    if (!b || b.disabled) return;
    const id = b.dataset.id;
    if (b.dataset.accion === 'favorito') {
      const on = T.alternarFavorito(id);
      K.avisar(on ? 'Guardado en favoritos.' : 'Quitado de favoritos.', on ? { accion: { href: '#/favoritos', texto: 'Ver favoritos' } } : {});
    } else if (b.dataset.accion === 'comparar') {
      const r = T.alternarComparar(id);
      K.avisar(r.msg, r.ok ? (r.dentro && T.comparados().length >= 2 ? { accion: { href: '#/comparar', texto: 'Comparar ahora' } } : {}) : { tipo: 'error', accion: { href: '#/comparar', texto: 'Ver comparación' } });
    } else if (b.dataset.accion === 'agregar') {
      const p = D.producto(id);
      if (!p) return;
      const sel = D.seleccionPorDefecto(p);
      const r = T.agregar(id, sel, 1);
      const opciones = (p.variantes || []).length ? ` (${D.textoSeleccion(p, sel)})` : '';
      K.avisar(r.ok ? r.msg.replace(/\.$/, '') + opciones + '.' : r.msg, r.ok ? { accion: { href: '#/carrito', texto: 'Ver carrito' } } : { tipo: 'error' });
    }
  });
  K.on('favoritos', () => ui.refrescarBotones());
  K.on('comparar', () => ui.refrescarBotones());
})();
