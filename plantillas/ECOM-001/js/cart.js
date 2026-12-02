/* =====================================================================
   ECOM-001 · CARRITO DE COMPRAS
   Guarda en localStorage líneas { clave, id, color, talla, cantidad }.
   La clave une producto + color + talla para no duplicar líneas.
   Los precios siempre se leen de data.js (nunca del almacenamiento),
   así un cambio de precio se refleja al recargar.
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const C = TIENDA.config;
  const MAX = C.cantidadMaxima;

  /* ---------- Estado ---------- */
  /* Limpia lo guardado: productos que ya no existen o se agotaron, colores o tallas
     que se quitaron de data.js, cantidades inválidas y líneas repetidas. */
  const cargar = () => {
    const vistas = new Set();
    return B.leerLista(C.claveCarrito)
      .filter((l) => {
        const p = l && B.producto(l.id);
        if (!p || p.disponibilidad === 'agotado' || !p.colores.includes(l.color) || !p.tallas.includes(l.talla)) return false;
        const clave = claveDe(l.id, l.color, l.talla);
        if (vistas.has(clave)) return false;
        vistas.add(clave);
        return true;
      })
      .map((l) => ({ clave: claveDe(l.id, l.color, l.talla), id: l.id, color: l.color, talla: l.talla,
        cantidad: Math.min(Math.max(1, Math.floor(Number(l.cantidad)) || 1), MAX) }));
  };
  const claveDe = (id, color, talla) => `${id}|${color}|${talla}`;
  let lineas = [];

  const persistir = () => { B.guardar(C.claveCarrito, lineas); B.emitir('carrito', lineas); };
  // Si el carrito cambia en otra pestaña, esta se actualiza.
  window.addEventListener('storage', (e) => { if (e.key === C.claveCarrito) { lineas = cargar(); B.emitir('carrito', lineas); } });

  /* ---------- API pública ---------- */
  B.carrito = {
    lineas: () => lineas.slice(),
    cantidadTotal: () => lineas.reduce((s, l) => s + l.cantidad, 0),
    subtotalLinea: (l) => B.producto(l.id).precio * l.cantidad,
    subtotal: () => lineas.reduce((s, l) => s + B.producto(l.id).precio * l.cantidad, 0),
    ahorro: () => lineas.reduce((s, l) => {
      const p = B.producto(l.id);
      return s + (p.precioAnterior ? (p.precioAnterior - p.precio) * l.cantidad : 0);
    }, 0),
    /** Costo de envío según método. Es gratis si el método lo permite (gratisConUmbral)
        y el subtotal llega al umbral de envioGratisDesde. */
    envio: (idMetodo = C.metodosEntrega[0].id) => {
      const m = C.metodosEntrega.find((x) => x.id === idMetodo) || C.metodosEntrega[0];
      if (!lineas.length) return 0;
      return m.gratisConUmbral && B.carrito.subtotal() >= C.envioGratisDesde ? 0 : m.costo;
    },
    total: (idMetodo) => B.carrito.subtotal() + B.carrito.envio(idMetodo),

    /** Añade una línea. Devuelve { ok, mensaje }. */
    agregar(id, color, talla, cantidad = 1) {
      const p = B.producto(id);
      if (!p) return { ok: false, mensaje: 'Producto no encontrado.' };
      if (p.disponibilidad === 'agotado') return { ok: false, mensaje: 'Este producto está agotado.' };
      if (!p.colores.includes(color)) return { ok: false, mensaje: 'Elige un color.' };
      if (!p.tallas.includes(talla)) return { ok: false, mensaje: 'Elige una talla.' };
      const clave = claveDe(id, color, talla);
      const existente = lineas.find((l) => l.clave === clave);
      // Si el vendedor definió unidades disponibles, no se puede pedir más de eso.
      if (p.existencias != null) {
        const enCarrito = lineas.filter((l) => l.id === id).reduce((s, l) => s + l.cantidad, 0);
        if (enCarrito + cantidad > p.existencias) return { ok: false, mensaje: `Solo quedan ${p.existencias} unidades de ${p.nombre}.` };
      }
      if (existente) {
        const nueva = Math.min(existente.cantidad + cantidad, MAX);
        const tope = nueva === MAX && existente.cantidad + cantidad > MAX;
        existente.cantidad = nueva;
        persistir();
        return { ok: true, mensaje: tope ? `Llegaste al máximo de ${MAX} unidades por producto.` : `${p.nombre} actualizado en el carrito.` };
      }
      lineas.push({ clave, id, color, talla, cantidad: Math.min(cantidad, MAX) });
      persistir();
      return { ok: true, mensaje: cantidad > MAX ? `Se añadieron ${MAX} unidades, el máximo por producto.` : `${p.nombre} se añadió al carrito.` };
    },
    cambiarCantidad(clave, cantidad) {
      const l = lineas.find((x) => x.clave === clave);
      if (!l) return;
      if (cantidad <= 0) return B.carrito.quitar(clave);
      l.cantidad = Math.min(cantidad, MAX);
      persistir();
    },
    quitar(clave) { lineas = lineas.filter((l) => l.clave !== clave); persistir(); },
    vaciar() { lineas = []; persistir(); }
  };

  /* ---------- Interfaz: panel lateral del carrito ---------- */
  const { el } = B;
  let confirmandoVaciar = false;

  function lineaUI(l) {
    const p = B.producto(l.id);
    const color = B.color(l.color);
    return el('li', { class: 'linea' },
      el('div', { class: 'linea__img', html: B.ilustracion(p, l.color) }),
      el('div', { class: 'linea__info' },
        el('p', { class: 'linea__nombre', text: p.nombre }),
        el('p', { class: 'linea__variante' },
          el('span', { class: 'punto punto--linea', style: `--c:${color.hex}`, 'aria-hidden': 'true' }),
          `Color: ${color.nombre} · Talla: ${l.talla}`),
        el('p', { class: 'linea__precio' }, `${B.cop(p.precio)} c/u`,
          p.precioAnterior ? el('s', { class: 'linea__anterior', 'aria-label': `antes ${B.cop(p.precioAnterior)}` }, B.cop(p.precioAnterior)) : null),
        el('div', { class: 'linea__acciones' },
          el('div', { class: 'cantidad', role: 'group', 'aria-label': `Cantidad de ${p.nombre}` },
            el('button', { type: 'button', class: 'cantidad__btn', 'data-foco': `${l.clave}|menos`, 'aria-label': l.cantidad === 1 ? `Quitar ${p.nombre} del carrito` : 'Restar una unidad', html: B.icono(l.cantidad === 1 ? 'basura' : 'menos'), onclick: () => B.carrito.cambiarCantidad(l.clave, l.cantidad - 1) }),
            el('span', { class: 'cantidad__valor', 'aria-live': 'polite', text: l.cantidad }),
            el('button', { type: 'button', class: 'cantidad__btn', 'data-foco': `${l.clave}|mas`, 'aria-label': 'Sumar una unidad', disabled: l.cantidad >= MAX, html: B.icono('mas'), onclick: () => B.carrito.cambiarCantidad(l.clave, l.cantidad + 1) })),
          el('button', { type: 'button', class: 'enlace-accion', 'data-foco': `${l.clave}|eliminar`, 'aria-label': `Eliminar ${p.nombre} del carrito`, onclick: () => { B.carrito.quitar(l.clave); B.aviso(`${p.nombre} se eliminó del carrito.`, 'info'); } }, 'Eliminar'))),
      el('p', { class: 'linea__subtotal', text: B.cop(B.carrito.subtotalLinea(l)) }));
  }

  function render() {
    // Conserva el foco del teclado aunque la lista se vuelva a dibujar.
    const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.foco : null;
    const n = B.carrito.cantidadTotal();
    document.querySelectorAll('[data-contador-carrito]').forEach((c) => { c.textContent = n; c.hidden = n === 0; });
    const btn = document.getElementById('btn-carrito');
    if (btn) btn.setAttribute('aria-label', `Abrir carrito (${n} ${n === 1 ? 'artículo' : 'artículos'})`);

    const lista = document.getElementById('carrito-lista');
    const vacio = document.getElementById('carrito-vacio');
    const pie = document.getElementById('carrito-pie');
    if (!lista) return;
    vacio.hidden = lineas.length > 0;
    pie.hidden = lineas.length === 0;
    lista.replaceChildren(...lineas.map(lineaUI));
    document.getElementById('carrito-titulo-cantidad').textContent = n ? `(${n})` : '';

    const sub = B.carrito.subtotal();
    const falta = Math.max(C.envioGratisDesde - sub, 0);
    document.getElementById('carrito-subtotal').textContent = B.cop(sub);
    const ahorro = B.carrito.ahorro();
    document.getElementById('carrito-ahorro-fila').hidden = ahorro === 0;
    document.getElementById('carrito-ahorro').textContent = B.cop(ahorro);
    document.getElementById('carrito-envio').textContent = B.carrito.envio() === 0 ? 'Gratis' : B.cop(B.carrito.envio());
    document.getElementById('carrito-total').textContent = B.cop(sub + B.carrito.envio('estandar'));
    document.getElementById('envio-progreso-texto').textContent = falta === 0
      ? '¡Tu envío estándar es gratis! (condición demostrativa)'
      : `Te faltan ${B.cop(falta)} para el envío estándar gratis (demostrativo).`;
    document.getElementById('envio-progreso-barra').style.width = `${Math.min(sub / C.envioGratisDesde, 1) * 100}%`;

    confirmandoVaciar = false;
    document.getElementById('carrito-vaciar').textContent = 'Vaciar carrito';
    if (foco) {
      const destino = document.querySelector(`[data-foco="${CSS.escape(foco)}"]`)
        || document.querySelector('#carrito-lista .cantidad__btn') || document.getElementById('carrito-titulo');
      if (destino && document.getElementById('panel-carrito').open) destino.focus();
    }
  }

  function iniciar() {
    const panel = document.getElementById('panel-carrito');
    document.getElementById('btn-carrito').addEventListener('click', () => B.abrirPanel(panel));
    document.getElementById('carrito-seguir').addEventListener('click', () => {
      panel.close();
      document.getElementById('tienda').scrollIntoView({ behavior: B.reducirMovimiento ? 'auto' : 'smooth' });
    });
    document.getElementById('carrito-vacio-ir').addEventListener('click', () => panel.close());
    // Vaciar pide una segunda confirmación en el mismo botón (sin alert()).
    const vaciar = document.getElementById('carrito-vaciar');
    vaciar.addEventListener('click', () => {
      if (!confirmandoVaciar) { confirmandoVaciar = true; vaciar.textContent = '¿Seguro? Pulsa de nuevo para vaciar'; return; }
      B.carrito.vaciar();
      B.aviso('Vaciaste el carrito.', 'info');
    });
    B.escuchar('carrito', render);
    render();
  }

  // Espera a que la fuente de datos (data.js o Supabase) tenga los productos.
  document.addEventListener('DOMContentLoaded', () => B.fuente.listo.then(() => { lineas = cargar(); iniciar(); }));
})();
