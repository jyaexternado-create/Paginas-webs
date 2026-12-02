/* =====================================================================
   ECOM-001 · CHECKOUT (3 pasos + confirmación)
   NUNCA cobra dinero ni pide datos de tarjeta.
   · Modo demostración: el pedido se guarda solo en este navegador para
     verlo en el panel del vendedor (admin.html). No sale a ningún lugar.
   · Modo conectado (Supabase): el pedido se registra en la base de datos
     del vendedor, que recalcula precios y total; el pago se coordina
     aparte (contra entrega o enlace de pago que envía el vendedor).
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const C = TIENDA.config;
  let paso = 1;
  let enviando = false;

  const $ = (id) => document.getElementById(id);
  const valor = (id) => ($(id).value || '').trim();
  const radio = (nombre) => (document.querySelector(`input[name="${nombre}"]:checked`) || {}).value;

  /* ---------- Validación ---------- */
  const REGLAS = {
    'co-nombre': (v) => v.length >= 3 && /\s/.test(v) ? '' : 'Escribe tu nombre y apellido.',
    'co-correo': (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Escribe un correo válido, por ejemplo nombre@correo.com.',
    'co-telefono': (v) => /^3\d{9}$/.test(v.replace(/[\s().-]/g, '').replace(/^(\+?57)(?=3\d{9}$)/, '')) ? '' : 'Escribe un celular colombiano de 10 dígitos que empiece por 3 (puedes anteponer +57).',
    'co-direccion': (v) => v.length >= 6 ? '' : 'Escribe la dirección completa.',
    'co-ciudad': (v) => v.length >= 3 ? '' : 'Escribe la ciudad o municipio.',
    'co-departamento': (v) => v ? '' : 'Elige un departamento.'
  };

  function marcar(id, mensaje) {
    const campo = $(id);
    const error = $(`${id}-error`);
    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    if (error) error.textContent = mensaje;
    return !mensaje;
  }

  const camposDelPaso = (n) => {
    if (n === 1) return ['co-nombre', 'co-correo', 'co-telefono'];
    if (n === 2) return radio('entrega') === 'recoger' ? [] : ['co-direccion', 'co-ciudad', 'co-departamento'];
    return [];
  };

  function validarPaso(n) {
    let primero = null;
    camposDelPaso(n).forEach((id) => {
      const ok = marcar(id, REGLAS[id](valor(id)));
      if (!ok && !primero) primero = id;
    });
    if (n === 3) {
      const acepta = $('co-acepto').checked;
      $('co-acepto-error').textContent = acepta ? '' : 'Debes aceptar que esta compra es una demostración.';
      $('co-acepto').setAttribute('aria-invalid', acepta ? 'false' : 'true');
      if (!acepta && !primero) primero = 'co-acepto';
    }
    if (primero) { $(primero).focus(); return false; }
    return true;
  }

  /* ---------- Pasos ---------- */
  function irA(n) {
    paso = n;
    document.querySelectorAll('#checkout-form [data-paso]').forEach((s) => { s.hidden = Number(s.dataset.paso) !== n; });
    document.querySelectorAll('#checkout-pasos [data-indicador]').forEach((li) => {
      const i = Number(li.dataset.indicador);
      li.classList.toggle('hecho', i < n);
      if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (n === 3) revision();
    const titulo = document.querySelector(`#checkout-form [data-paso="${n}"] h3`);
    if (titulo) titulo.focus();
    $('panel-checkout').scrollTop = 0;
    resumen();
  }

  /* Paso 3: muestra lo escrito en los pasos anteriores con botones para corregirlo. */
  function revision() {
    const entrega = C.metodosEntrega.find((m) => m.id === radio('entrega'));
    const destino = entrega.id === 'recoger'
      ? entrega.detalle
      : `${valor('co-direccion')}, ${valor('co-ciudad')}, ${valor('co-departamento')}`;
    const bloque = (titulo, lineas, pasoDestino) => B.el('div', { class: 'revision__bloque' },
      B.el('div', {}, B.el('strong', { text: titulo }), ...lineas.map((t) => B.el('span', { text: t }))),
      B.el('button', { type: 'button', class: 'enlace-accion', 'aria-label': `Editar ${titulo.toLowerCase()}`, onclick: () => irA(pasoDestino) }, 'Editar'));
    $('co-revision').replaceChildren(
      bloque('Tus datos', [valor('co-nombre'), valor('co-correo'), valor('co-telefono')], 1),
      bloque('Entrega', [entrega.nombre, destino], 2));
  }

  function alternarDireccion() {
    const recoger = radio('entrega') === 'recoger';
    $('co-bloque-direccion').hidden = recoger;
    resumen();
  }

  /* ---------- Resumen del pedido ---------- */
  function resumen() {
    const entrega = radio('entrega') || 'estandar';
    $('co-resumen-lista').replaceChildren(...B.carrito.lineas().map((l) => {
      const p = B.producto(l.id);
      return B.el('li', { class: 'resumen__linea' },
        B.el('span', { class: 'resumen__img', html: B.ilustracion(p, l.color) }),
        B.el('span', { class: 'resumen__texto' },
          B.el('strong', { text: p.nombre }),
          B.el('small', { text: `${B.color(l.color).nombre} · ${l.talla} · ${l.cantidad} ${l.cantidad === 1 ? 'unidad' : 'unidades'}` })),
        B.el('span', { class: 'resumen__precio', text: B.cop(B.carrito.subtotalLinea(l)) }));
    }));
    const envio = B.carrito.envio(entrega);
    // El precio de cada método se recalcula (el estándar puede quedar gratis).
    document.querySelectorAll('#co-entregas .opcion').forEach((o) => {
      const costo = B.carrito.envio(o.querySelector('input').value);
      o.querySelector('.opcion__precio').textContent = costo === 0 ? 'Gratis' : B.cop(costo);
    });
    const ahorro = B.carrito.ahorro();
    $('co-ahorro-fila').hidden = ahorro === 0;
    $('co-ahorro').textContent = B.cop(ahorro);
    $('co-subtotal').textContent = B.cop(B.carrito.subtotal());
    $('co-envio').textContent = envio === 0 ? 'Gratis' : B.cop(envio);
    $('co-total').textContent = B.cop(B.carrito.total(entrega));
  }

  /* ---------- Abrir / confirmar ---------- */
  B.abrirCheckout = () => {
    if (!B.carrito.lineas().length) { B.aviso('Tu carrito está vacío.', 'error'); return; }
    const panelCarrito = $('panel-carrito');
    if (panelCarrito.open) panelCarrito.close();
    $('checkout-form').hidden = false;
    $('checkout-pasos').hidden = false;
    $('checkout-resumen').hidden = false;
    $('checkout-confirmacion').hidden = true;
    enviando = false;
    B.abrirPanel($('panel-checkout'));
    irA(1);
  };

  async function confirmar(e) {
    e.preventDefault();
    if (enviando) return;                   // evita doble envío
    // Enter dentro de un campo de los pasos 1 o 2 avanza de paso, no confirma.
    if (paso < 3) { if (validarPaso(paso)) irA(paso + 1); return; }
    if (!validarPaso(3)) return;
    enviando = true;
    const boton = $('co-confirmar');
    boton.disabled = true;
    boton.setAttribute('aria-busy', 'true');
    $('co-error').textContent = '';

    const entrega = C.metodosEntrega.find((m) => m.id === radio('entrega'));
    const pago = C.metodosPago.find((m) => m.id === radio('pago'));
    const recoger = entrega.id === 'recoger';
    const pedido = {
      cliente: { nombre: valor('co-nombre'), correo: valor('co-correo'), telefono: valor('co-telefono') },
      entrega: { id: entrega.id, nombre: entrega.nombre, direccion: recoger ? '' : valor('co-direccion'),
        ciudad: recoger ? '' : valor('co-ciudad'), departamento: recoger ? '' : valor('co-departamento') },
      pago: { id: pago.id, nombre: pago.nombre },
      items: B.carrito.lineas().map((l) => {
        const p = B.producto(l.id);
        return { id: l.id, nombre: p.nombre, color: l.color, colorNombre: B.color(l.color).nombre, talla: l.talla, cantidad: l.cantidad, precio: p.precio };
      }),
      subtotal: B.carrito.subtotal(),
      envio: B.carrito.envio(entrega.id),
      total: B.carrito.total(entrega.id)
    };
    const unidades = B.carrito.cantidadTotal();

    try {
      // Demostración: se guarda en este navegador. Conectado: Supabase recalcula precios y total.
      const r = await B.fuente.crearPedido(pedido);
      const total = r && r.total != null ? r.total : pedido.total;
      $('cf-referencia').textContent = `#${r.id}`;
      $('cf-nombre').textContent = pedido.cliente.nombre.split(/\s+/)[0];
      $('cf-detalle').textContent = `${unidades} ${unidades === 1 ? 'prenda' : 'prendas'} · ${entrega.nombre} · ${pago.nombre} · Total ${B.cop(total)} (sin cobrar)`;
      $('checkout-form').hidden = true;
      $('checkout-pasos').hidden = true;
      $('checkout-resumen').hidden = true;
      $('checkout-confirmacion').hidden = false;
      $('checkout-confirmacion').focus();
      // Se vacía el carrito y se borra el formulario.
      B.carrito.vaciar();
      $('checkout-form').reset();
      document.querySelectorAll('#checkout-form [aria-invalid]').forEach((c) => c.setAttribute('aria-invalid', 'false'));
      document.querySelectorAll('#checkout-form .campo__error').forEach((p) => { p.textContent = ''; });
      alternarDireccion();
    } catch (err) {
      $('co-error').textContent = `No se pudo registrar el pedido: ${err.message}`;
      $('co-error').focus();
    } finally {
      enviando = false;
      boton.disabled = false;
      boton.removeAttribute('aria-busy');
    }
  }

  /* ---------- Montaje ---------- */
  document.addEventListener('DOMContentLoaded', () => B.fuente.listo.then(() => {
    // Textos según el modo: demostración (solo este navegador) o conectado (pedido real, sin cobro).
    const modo = B.fuente.modo === 'real' ? 'real' : 'demo';
    document.querySelectorAll('[data-solo]').forEach((n) => { n.hidden = n.dataset.solo !== modo; });
    const select = $('co-departamento');
    select.append(...TIENDA.departamentos.map((d) => B.el('option', { value: d }, d)));

    const crearOpcion = (nombre, m, i, extra) => B.el('label', { class: 'opcion' },
      B.el('input', { type: 'radio', name: nombre, value: m.id, checked: i === 0 }),
      B.el('span', { class: 'opcion__texto' },
        B.el('strong', { text: m.nombre }),
        B.el('small', { text: m.detalle })),
      extra ? B.el('span', { class: 'opcion__precio', text: extra }) : null);

    $('co-entregas').append(...C.metodosEntrega.map((m, i) => crearOpcion('entrega', m, i, m.costo ? B.cop(m.costo) : 'Gratis')));
    $('co-pagos').append(...C.metodosPago.map((m, i) => crearOpcion('pago', m, i)));

    $('checkout-form').addEventListener('change', (e) => {
      if (e.target.name === 'entrega') alternarDireccion();
      if (e.target.id === 'co-acepto' && e.target.checked) { $('co-acepto-error').textContent = ''; e.target.setAttribute('aria-invalid', 'false'); }
      if (e.target.id === 'co-departamento' && e.target.value) marcar('co-departamento', '');
    });
    $('checkout-form').addEventListener('submit', confirmar);
    // Validación al salir de cada campo (solo si ya se escribió algo).
    Object.keys(REGLAS).forEach((id) => $(id).addEventListener('blur', () => { if (valor(id)) marcar(id, REGLAS[id](valor(id))); }));
    document.querySelectorAll('#checkout-form [data-siguiente]').forEach((b) => b.addEventListener('click', () => { if (validarPaso(paso)) irA(paso + 1); }));
    document.querySelectorAll('#checkout-form [data-anterior]').forEach((b) => b.addEventListener('click', () => irA(paso - 1)));
    $('carrito-pagar').addEventListener('click', B.abrirCheckout);
    $('cf-volver').addEventListener('click', () => {
      $('panel-checkout').close();
      $('tienda').scrollIntoView({ behavior: B.reducirMovimiento ? 'auto' : 'smooth' });
    });
    B.escuchar('carrito', () => { if ($('panel-checkout').open && !$('checkout-resumen').hidden) resumen(); });
  }));
})();
