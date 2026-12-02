/* =====================================================================
   ECOM-002 · Checkout DEMOSTRATIVO en 3 pasos
   1. Comprador · 2. Entrega · 3. Resumen y confirmación
   No pide datos de tarjeta, no cobra y no envía nada a ningún servidor.
   La compra de demostración se guarda solo en este navegador para verla
   en el panel administrativo demo. Punto de conexión futuro: confirmar().
   ===================================================================== */
window.KUBIK = window.KUBIK || {};

(() => {
  const K = KUBIK, D = KUBIK.datos, T = KUBIK.tienda, U = KUBIK.ui;
  const esc = K.esc, el = K.el;

  // Se conserva mientras la pestaña esté abierta, para volver atrás sin perder datos.
  const datos = { nombre: '', apellidos: '', correo: '', telefono: '', departamento: '', ciudad: '', direccion: '', complemento: '', metodo: 'estandar', acepto: false };
  let paso = 1;
  let confirmado = null;

  const CAMPOS = {
    1: [
      ['nombre', (v) => K.validar.nombre(v), 'Escribe tu nombre (solo letras).'],
      ['apellidos', (v) => K.validar.nombre(v), 'Escribe tus apellidos (solo letras).'],
      ['correo', (v) => K.validar.correo(v), 'Escribe un correo válido, por ejemplo nombre@correo.com.'],
      ['telefono', (v) => K.validar.telefono(v), 'Escribe un celular colombiano de 10 dígitos que empiece por 3 (puedes anteponer +57).']
    ],
    2: [
      ['departamento', (v) => D.ajustes().territorio.some((t) => t.nombre === v), 'Elige el departamento.'],
      ['ciudad', (v) => v.trim().length >= 2 && v.trim().length <= 60, 'Escribe la ciudad o municipio.'],
      ['direccion', (v) => metodoActual().sinDireccion || v.trim().length >= 6, 'Escribe la dirección completa (calle, número y barrio).']
    ]
  };
  const metodoActual = () => D.ajustes().config.metodosEntrega.find((m) => m.id === datos.metodo) || D.ajustes().config.metodosEntrega[0];

  function campo(id, etiqueta, attrs = {}, ayuda) {
    const c = el('div', { class: 'campo' });
    const input = attrs.tipo === 'select' ? el('select', { id: `co-${id}`, name: id }) : el('input', { id: `co-${id}`, name: id, value: datos[id], ...attrs });
    input.setAttribute('aria-describedby', `co-${id}-e${ayuda ? ` co-${id}-a` : ''}`);
    input.addEventListener('input', () => { datos[id] = input.value; if (input.getAttribute('aria-invalid') === 'true') validarCampo(id); });
    input.addEventListener('change', () => { datos[id] = input.value; });
    c.append(el('label', { for: `co-${id}`, html: etiqueta }), input);
    if (ayuda) c.append(el('p', { class: 'campo__ayuda', id: `co-${id}-a`, text: ayuda }));
    c.append(el('p', { class: 'campo__error', id: `co-${id}-e` }));
    return c;
  }
  function validarCampo(id) {
    const regla = [...CAMPOS[1], ...CAMPOS[2]].find((r) => r[0] === id);
    const input = document.getElementById(`co-${id}`);
    if (!regla || !input) return true;
    const ok = regla[1](input.value);
    input.setAttribute('aria-invalid', !ok);
    document.getElementById(`co-${id}-e`).textContent = ok ? '' : regla[2];
    return ok;
  }
  function validarPaso(n) {
    let primero = null;
    CAMPOS[n].forEach(([id]) => { if (!validarCampo(id) && !primero) primero = document.getElementById(`co-${id}`); });
    if (primero) primero.focus();
    return !primero;
  }

  function render() {
    const raiz = el('div', { class: 'contenedor' });
    if (confirmado) return renderConfirmacion(raiz);
    raiz.append(U.migas([['Inicio', '#/'], ['Carrito', '#/carrito'], ['Finalizar compra']]));
    raiz.append(el('h1', { class: 'pagina-titulo', tabindex: '-1', html: 'Finalizar compra <span class="etiqueta-demo">Demostración</span>' }));
    if (!T.lineas().length) {
      raiz.append(U.vacio({ icono: 'carrito', titulo: 'No hay productos para comprar', texto: 'Tu carrito está vacío. Agrega productos para probar el checkout de demostración.', acciones: [el('a', { class: 'boton boton--primario', href: '#/catalogo', text: 'Ver productos' })] }), el('div', { style: 'height:48px' }));
      return { titulo: 'Finalizar compra', nodo: raiz };
    }
    raiz.append(el('div', { class: 'nota', style: 'margin:6px 0 18px', html: `${K.icono('info')}<p>Checkout de demostración: no se cobra dinero, no se piden datos de tarjeta y no se envía información a ninguna tienda.</p>` }));
    const cont = el('div', { class: 'checkout' });
    const izq = el('div');
    const pasos = el('ol', { class: 'pasos', 'aria-label': 'Pasos de la compra' });
    ['Tus datos', 'Entrega', 'Revisa y confirma'].forEach((t, i) => pasos.append(el('li', { class: i + 1 < paso ? 'hecho' : '', 'aria-current': i + 1 === paso ? 'step' : null }, el('span', { text: t }), i + 1 < paso ? el('span', { class: 'sr-only', text: ' (completado)' }) : null)));
    izq.append(pasos);
    const form = el('form', { class: 'formulario', novalidate: true, id: 'form-checkout' });
    const resumenCaja = el('div');
    const pintarResumen = () => { resumenCaja.innerHTML = ''; resumenCaja.append(K.resumenCompra({ conCupon: false, boton: false, metodo: datos.metodo, items: true })); };

    if (paso === 1) {
      form.append(el('h2', { id: 'paso-titulo', tabindex: '-1', text: '1. Tus datos' }));
      const g = el('div', { class: 'campos campos--2' });
      g.append(campo('nombre', 'Nombre', { autocomplete: 'given-name', maxlength: 60 }), campo('apellidos', 'Apellidos', { autocomplete: 'family-name', maxlength: 60 }),
        campo('correo', 'Correo electrónico', { type: 'email', autocomplete: 'email', maxlength: 100 }), campo('telefono', 'Celular', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: 16, placeholder: '300 000 0000' }, 'Para coordinar la entrega.'));
      form.append(g);
    } else if (paso === 2) {
      form.append(el('h2', { id: 'paso-titulo', tabindex: '-1', text: '2. Entrega' }));
      const fs = el('fieldset', { class: 'metodos' }, el('legend', { text: 'Método de entrega (valores de ejemplo)' }));
      const t = T.totales();
      D.ajustes().config.metodosEntrega.forEach((m) => {
        const gratis = m.gratisConUmbral && t.subtotal - t.descuento >= D.ajustes().config.envioGratisDesde;
        const input = el('input', { type: 'radio', name: 'metodo', value: m.id, id: `co-metodo-${m.id}`, checked: datos.metodo === m.id });
        input.addEventListener('change', () => { datos.metodo = m.id; pintarResumen(); dir.hidden = !!m.sinDireccion; });
        fs.append(el('label', { class: 'metodo', for: `co-metodo-${m.id}` }, input, el('span', { text: m.nombre }), el('b', { text: gratis || !m.costo ? 'Gratis' : K.pesos(m.costo) }), el('small', { text: m.detalle })));
      });
      form.append(fs);
      const g = el('div', { class: 'campos campos--2', style: 'margin-top:18px' });
      const cDep = campo('departamento', 'Departamento', { tipo: 'select' });
      const sel = cDep.querySelector('select');
      sel.append(el('option', { value: '', text: 'Elige…' }));
      D.ajustes().territorio.forEach((t2) => sel.append(el('option', { value: t2.nombre, text: t2.nombre, selected: datos.departamento === t2.nombre })));
      sel.addEventListener('change', () => {
        const t2 = D.ajustes().territorio.find((x) => x.nombre === sel.value);
        const ciudad = document.getElementById('co-ciudad');
        if (t2 && ciudad && !ciudad.value) { ciudad.value = t2.capital; datos.ciudad = t2.capital; }
        validarCampo('departamento');
      });
      const cCiudad = campo('ciudad', 'Ciudad o municipio', { autocomplete: 'address-level2', maxlength: 60, list: 'co-ciudades' });
      const dl = el('datalist', { id: 'co-ciudades' });
      [...new Set(D.ajustes().territorio.map((x) => x.capital))].forEach((c) => dl.append(el('option', { value: c })));
      cCiudad.append(dl);
      g.append(cDep, cCiudad);
      const dir = el('div', { class: 'campos', style: 'grid-column:1/-1', hidden: !!metodoActual().sinDireccion });
      dir.append(campo('direccion', 'Dirección', { autocomplete: 'street-address', maxlength: 120, placeholder: 'Calle 00 # 00-00, barrio' }),
        campo('complemento', 'Información complementaria <small>(opcional)</small>', { maxlength: 120, placeholder: 'Apartamento, torre, punto de referencia' }));
      g.append(dir);
      form.append(g);
    } else {
      form.append(el('h2', { id: 'paso-titulo', tabindex: '-1', text: '3. Revisa y confirma' }));
      const m = metodoActual();
      const rev = el('div', { class: 'revision' });
      const bloque = (titulo, texto, irA) => {
        const b = el('button', { type: 'button', class: 'enlace', text: 'Editar', 'aria-label': `Editar ${titulo.toLowerCase()}` });
        b.addEventListener('click', () => ir(irA));
        rev.append(el('div', {}, el('h3', { text: titulo }), b, el('p', { text: texto })));
      };
      bloque('Comprador', `${datos.nombre} ${datos.apellidos} · ${datos.correo} · ${datos.telefono}`, 1);
      bloque('Entrega', `${m.nombre}${m.sinDireccion ? '' : ` · ${datos.direccion}${datos.complemento ? ', ' + datos.complemento : ''}`} · ${datos.ciudad}, ${datos.departamento}`, 2);
      bloque('Pago', 'No aplica en la demostración. Una tienda real conectaría aquí una pasarela autorizada.', 3);
      rev.lastChild.querySelector('.enlace').remove();
      form.append(rev);
      const chk = el('input', { type: 'checkbox', id: 'co-acepto', checked: datos.acepto, 'aria-describedby': 'co-acepto-e' });
      chk.addEventListener('change', () => { datos.acepto = chk.checked; if (chk.checked) { chk.removeAttribute('aria-invalid'); K.$('#co-acepto-e').textContent = ''; } });
      form.append(el('label', { class: 'casilla', for: 'co-acepto' }, chk, el('span', { html: 'Entiendo que es una <strong>compra de demostración</strong>: no se cobrará ni se enviará nada. Leí los <a href="#/info/terminos" target="_blank">términos</a> y la <a href="#/info/privacidad" target="_blank">política de privacidad</a>.' })),
        el('p', { class: 'campo__error', id: 'co-acepto-e', role: 'alert' }));
    }

    const pie = el('div', { class: 'form-pie' });
    if (paso > 1) { const atras = el('button', { type: 'button', class: 'boton boton--borde', html: `${K.icono('atras')} Volver` }); atras.addEventListener('click', () => ir(paso - 1)); pie.append(atras); } else pie.append(el('a', { class: 'boton boton--borde', href: '#/carrito', html: `${K.icono('atras')} Volver al carrito` }));
    pie.append(el('button', { type: 'submit', class: 'boton boton--primario', id: 'co-siguiente', html: paso < 3 ? `Continuar ${K.icono('flecha')}` : `${K.icono('check')} Confirmar compra de demostración` }));
    form.append(pie);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (paso < 3) { if (validarPaso(paso)) ir(paso + 1); return; }
      confirmar(form);
    });
    izq.append(form);
    pintarResumen();
    cont.append(izq, resumenCaja);
    raiz.append(cont);
    return { titulo: `Finalizar compra (paso ${paso} de 3)`, nodo: raiz };
  }

  function ir(n) {
    paso = n;
    K.app.render(true);
    const h = document.getElementById('paso-titulo');
    if (h) h.focus();
  }

  // PUNTO DE CONEXIÓN: aquí una tienda real enviaría el pedido a su backend
  // (por ejemplo una función de Supabase) y redirigiría a la pasarela de pago.
  function confirmar(form) {
    const boton = K.$('#co-siguiente', form);
    if (boton.getAttribute('aria-busy') === 'true') return;
    if (!datos.acepto) {
      const c = K.$('#co-acepto'); c.setAttribute('aria-invalid', 'true');
      K.$('#co-acepto-e').textContent = 'Marca la casilla para confirmar que entiendes que es una demostración.';
      c.focus(); return;
    }
    if (![1, 2].every((n) => CAMPOS[n].every(([id, ok]) => ok(datos[id])))) { K.avisar('Faltan datos: revisa los pasos anteriores.', { tipo: 'error' }); ir(1); return; }
    // Revisión final de existencias.
    for (const l of T.lineas()) {
      if (T.maximoPara(l.id, l.clave) < l.cant) { K.avisar(`Las existencias de «${D.nombreCompleto(l.p)}» cambiaron. Revisa tu carrito.`, { tipo: 'error' }); location.hash = '#/carrito'; return; }
    }
    boton.setAttribute('aria-busy', 'true');
    const t = T.totales(datos.metodo);
    const m = metodoActual();
    const pedido = T.registrarDemo({
      cliente: { nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(), correo: datos.correo.trim(), telefono: datos.telefono.replace(/[\s()-]/g, '') },
      entrega: { departamento: datos.departamento, ciudad: datos.ciudad.trim(), direccion: m.sinDireccion ? '' : datos.direccion.trim(), complemento: m.sinDireccion ? '' : datos.complemento.trim(), metodo: m.nombre },
      items: T.lineas().map((l) => ({ id: l.id, nombre: D.nombreCompleto(l.p), opciones: D.textoSeleccion(l.p, l.sel), cantidad: l.cant, unitario: l.unitario })),
      subtotal: t.subtotal, descuento: t.descuento, cupon: t.cuponAplica ? t.cupon.codigo : '', envio: t.envio, total: t.total
    });
    confirmado = { pedido, nombre: datos.nombre.trim() };
    T.vaciar();
    Object.assign(datos, { metodo: 'estandar', acepto: false });
    paso = 1;
    K.app.render(true);
  }

  function renderConfirmacion(raiz) {
    const { pedido, nombre } = confirmado;
    const box = el('section', { class: 'confirmacion', 'aria-labelledby': 'cf-titulo' });
    box.innerHTML = `<span class="confirmacion__sello">DEMOSTRACIÓN</span>
      <h1 id="cf-titulo" tabindex="-1">¡Listo, ${esc(nombre)}! Terminaste la compra de demostración</h1>
      <p class="confirmacion__numero">Referencia de prueba: <strong id="cf-numero">${esc(pedido.numero)}</strong></p>
      <div class="nota">${K.icono('info')}<p><strong>No se creó un pedido real, no se cobró dinero y no se envió información a ninguna tienda.</strong> Esta compra de prueba se guardó solo en este navegador para que puedas verla en el <a href="admin.html">panel administrativo de demostración</a> y en tu <a href="#/perfil">perfil demo</a>.</p></div>
      <p>Total simulado: <strong>${K.pesos(pedido.total)}</strong> · ${pedido.items.reduce((s, i) => s + i.cantidad, 0)} unidad(es) · ${esc(pedido.entrega.metodo)}</p>
      <div class="confirmacion__acciones"><a class="boton boton--primario" href="#/catalogo">Seguir explorando</a><a class="boton boton--borde" href="admin.html">Ver en el panel demo</a></div>`;
    raiz.append(box);
    return { titulo: 'Compra de demostración terminada', nodo: raiz };
  }

  K.vistas.checkout = () => render();
  // Al salir de la confirmación, el checkout vuelve a empezar.
  K.on('navegar', (ruta) => { if (ruta !== 'checkout') confirmado = null; });
})();
