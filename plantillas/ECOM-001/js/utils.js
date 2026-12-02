/* =====================================================================
   ECOM-001 · UTILIDADES COMPARTIDAS
   Formato de moneda, almacenamiento seguro, creación de elementos,
   avisos (toasts) e iconos. Lo usan cart.js, favorites.js,
   checkout.js y main.js. No se edita para personalizar.
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const C = TIENDA.config;

  /** Formato de pesos colombianos: $189.900 */
  const formatoCOP = new Intl.NumberFormat(C.locale, { style: 'currency', currency: C.moneda, maximumFractionDigits: 0 });
  B.cop = (valor) => formatoCOP.format(valor).replace(/\s/g, '');

  /** localStorage con protección: si el navegador lo bloquea, la tienda sigue funcionando. */
  B.guardar = (clave, valor) => {
    try { localStorage.setItem(clave, JSON.stringify(valor)); return true; } catch (e) { return false; }
  };
  B.leer = (clave, porDefecto) => {
    try { const v = JSON.parse(localStorage.getItem(clave)); return v ?? porDefecto; } catch (e) { return porDefecto; }
  };

  /** Crea un elemento. Los textos van con textContent (nunca como HTML). */
  B.el = (etiqueta, atributos = {}, ...hijos) => {
    const el = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(atributos)) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;            // solo para SVG generado por el propio código
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const h of hijos.flat()) {
      if (h == null || h === false) continue;
      el.append(h instanceof Node ? h : document.createTextNode(String(h)));
    }
    return el;
  };

  /** Reemplaza {envioGratis} y {diasCambio} en los textos de data.js. */
  B.plantilla = (texto) => String(texto)
    .replace(/\{envioGratis\}/g, B.cop(C.envioGratisDesde))
    .replace(/\{diasCambio\}/g, C.diasCambio);

  /** Lee una lista guardada; si está dañada o no es lista, devuelve []. */
  B.leerLista = (clave) => { const v = B.leer(clave, []); return Array.isArray(v) ? v : []; };

  B.producto = (id) => TIENDA.productos.find((p) => p.id === id);
  B.color = (clave) => TIENDA.colores[clave] || { nombre: clave, hex: '#999999' };
  B.coleccion = (id) => TIENDA.colecciones.find((c) => c.id === id);
  B.categoria = (id) => TIENDA.categorias.find((c) => c.id === id);
  B.reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Aviso flotante accesible (sustituye a alert()). tipo: ok | error | info */
  B.aviso = (texto, tipo = 'ok') => {
    const zona = document.getElementById('avisos');
    if (!zona) return;
    // Un <dialog> modal tapa todo lo demás: los avisos se mueven dentro del panel abierto.
    const abierto = [...document.querySelectorAll('dialog[open]')].pop();
    const destino = abierto || document.body;
    if (zona.parentElement !== destino) destino.append(zona);
    const a = B.el('div', { class: `aviso aviso--${tipo}`, role: tipo === 'error' ? 'alert' : 'status' }, texto);
    zona.append(a);
    setTimeout(() => { a.classList.add('aviso--saliendo'); setTimeout(() => a.remove(), 300); }, 3200);
  };

  /* Iconos de línea (24×24). */
  const ICONOS = {
    buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    corazon: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
    bolsa: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    basura: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>',
    filtro: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    camion: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    cambio: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    estrella: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'
  };
  B.icono = (nombre, clase = 'icono') =>
    `<svg class="${clase}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONOS[nombre] || ''}</svg>`;
  B.iconoEl = (nombre, clase) => {
    const s = document.createElement('span');
    s.className = 'icono-caja';
    s.innerHTML = B.icono(nombre, clase);
    return s;
  };

  /** Pequeño bus de eventos para que los módulos se avisen cambios. */
  B.emitir = (nombre, detalle) => document.dispatchEvent(new CustomEvent(`brava:${nombre}`, { detail: detalle }));
  B.escuchar = (nombre, fn) => document.addEventListener(`brava:${nombre}`, (e) => fn(e.detail));
})();
