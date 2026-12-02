/* =====================================================================
   ECOM-002 · Utilidades compartidas (tienda y panel)
   Dinero en pesos enteros, almacenamiento seguro, creación de elementos,
   avisos accesibles, iconos y normalización de texto para búsquedas.
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK;

  /* ---------- Dinero: siempre enteros en pesos (sin decimales) ---------- */
  const fmt = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
  K.entero = (n) => {
    const v = Math.round(Number(n));
    return Number.isFinite(v) ? v : 0;
  };
  K.pesos = (n) => `$${fmt.format(K.entero(n))}`;
  // Porcentaje de un valor en pesos, redondeado hacia abajo (nunca cobra de más).
  K.porcentaje = (valor, pct) => Math.floor((K.entero(valor) * K.entero(pct)) / 100);
  K.descuentoPct = (precio, anterior) => (anterior && anterior > precio ? Math.round(((anterior - precio) * 100) / anterior) : 0);

  /* ---------- Texto ---------- */
  K.normalizar = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  K.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  K.plantilla = (texto) => String(texto ?? '')
    .replace(/\{envioGratis\}/g, K.pesos(K.datos ? K.datos.ajustes().config.envioGratisDesde : 0))
    .replace(/\{cupon\}/g, K.datos ? (K.datos.ajustes().config.cupones[0] || {}).codigo || '' : '');
  // Número de una especificación: "512 GB" → 512, "1 TB" → 1024, "1,3 kg" → 1.3, "26.000 DPI" → 26000
  K.numeroSpec = (v) => {
    if (v == null) return null;
    const s = String(v);
    const m = s.match(/(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)/);
    if (!m) return null;
    let n = Number(m[1].replace(/\./g, '').replace(',', '.'));
    if (/\bTB\b/i.test(s)) n *= 1024;
    if (/\bkg\b/i.test(s)) n *= 1000;
    if (/d[ií]as/i.test(s)) n *= 24;
    return n;
  };

  /* ---------- Almacenamiento local seguro ---------- */
  K.leer = (clave, defecto) => {
    try {
      const v = localStorage.getItem(clave);
      return v == null ? defecto : JSON.parse(v);
    } catch (e) { return defecto; }
  };
  K.guardar = (clave, valor) => {
    try { localStorage.setItem(clave, JSON.stringify(valor)); return true; } catch (e) { return false; }
  };
  K.borrar = (clave) => { try { localStorage.removeItem(clave); } catch (e) { /* sin acceso */ } };

  /* ---------- Eventos simples ---------- */
  const oyentes = {};
  K.on = (ev, fn) => { (oyentes[ev] = oyentes[ev] || []).push(fn); };
  K.emitir = (ev, dato) => (oyentes[ev] || []).forEach((fn) => { try { fn(dato); } catch (e) { console.error(e); } });

  /* ---------- DOM ---------- */
  K.$ = (sel, raiz = document) => raiz.querySelector(sel);
  K.$$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  K.el = (tag, attrs = {}, ...hijos) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(n.dataset, v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    hijos.flat().forEach((h) => { if (h != null && h !== false) n.append(h.nodeType ? h : document.createTextNode(String(h))); });
    return n;
  };

  /* ---------- Avisos (toasts) accesibles ---------- */
  K.avisar = (texto, opc = {}) => {
    let zona = document.getElementById('avisos');
    if (!zona) { zona = K.el('div', { id: 'avisos', class: 'avisos', 'aria-live': 'polite' }); document.body.append(zona); }
    const aviso = K.el('div', { class: `aviso${opc.tipo ? ' aviso--' + opc.tipo : ''}`, role: opc.tipo === 'error' ? 'alert' : 'status' },
      K.el('span', { text: texto }),
      opc.accion ? K.el('a', { class: 'aviso__accion', href: opc.accion.href, text: opc.accion.texto }) : null,
      K.el('button', { class: 'aviso__cerrar', type: 'button', 'aria-label': 'Cerrar aviso', html: K.icono('cerrar'), onclick: () => aviso.remove() }));
    zona.append(aviso);
    while (zona.children.length > 3) zona.firstChild.remove();
    setTimeout(() => aviso.remove(), opc.duracion || 4500);
  };

  /* ---------- Iconos (trazo, 24 × 24) ---------- */
  const I = {
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    carrito: '<path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    comparar: '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/><path d="M10 9h4M10 15h4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    cerrar: '<path d="m6 6 12 12M18 6 6 18"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    basura: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>',
    filtro: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    camion: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
    escudo: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    cambio: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
    smartphone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M2.5 18.5h19l-1.5-3.5h-16z"/>',
    tablet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M11 18h2"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    gamepad: '<path d="M7 7h10a4 4 0 0 1 4 4l.5 4.5a2.5 2.5 0 0 1-4.3 2L15 15H9l-2.2 2.5a2.5 2.5 0 0 1-4.3-2L3 11a4 4 0 0 1 4-4z"/><path d="M8 10v3M6.5 11.5h3"/><circle cx="16" cy="11" r=".8"/><circle cx="18" cy="13" r=".8"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    home: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    plug: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
    estrella: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
    cubo: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ojoNo: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 6 10 6a9.6 9.6 0 0 0 4.4-1"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    grafica: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    caja: '<path d="M3 7 12 3l9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    etiqueta: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
  };
  K.icono = (n, extra = '') => `<svg class="icono ${extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[n] || I.cubo}</svg>`;
  K.iconos = Object.keys(I);

  /* ---------- Logo ---------- */
  K.logoHTML = (marca) => {
    const l = marca.logo || {};
    if (l.imagen) return `<img src="${K.esc(l.imagen)}" alt="${K.esc(marca.nombre)}" class="logo__img">`;
    return `<span class="logo__marca" aria-hidden="true"><svg viewBox="0 0 32 32" class="logo__cubo"><path d="M16 2 4 9v14l12 7 12-7V9z" fill="#7657FF"/><path d="M16 16 4 9l12-7 12 7z" fill="#9C86FF"/><path d="M16 16v14l12-7V9z" fill="#38D6C5"/></svg></span><span class="logo__texto">${K.esc(l.texto || marca.nombre)}<span class="logo__sufijo">${K.esc(l.sufijo || '')}</span></span><span class="sr-only">${K.esc(marca.nombre)}</span>`;
  };

  /* ---------- CSV seguro (separador ;, BOM para Excel, sin inyección de fórmulas) ---------- */
  K.csv = (filas) => '﻿' + filas.map((f) => f.map((c) => {
    let s = String(c ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }).join(';')).join('\r\n');
  K.descargar = (nombre, contenido, tipo = 'text/csv;charset=utf-8') => {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const a = K.el('a', { href: url, download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* ---------- Validaciones ---------- */
  K.validar = {
    correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()),
    // Celular colombiano: 10 dígitos que empiezan por 3, con o sin +57; o fijo de 10 dígitos que empieza por 60.
    telefono: (v) => /^(?:\+?57)?(3\d{9}|60\d{8})$/.test(String(v).replace(/[\s()-]/g, '')),
    nombre: (v) => /^[\p{L}][\p{L}' .-]{1,59}$/u.test(String(v).trim())
  };

  K.reducido = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
})();
