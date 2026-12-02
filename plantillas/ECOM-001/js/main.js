/* =====================================================================
   ECOM-001 · LÓGICA PRINCIPAL
   Paneles, menú, buscador, catálogo (filtros, orden, búsqueda),
   detalle de producto, colecciones, newsletter demostrativo y pie.
   Todo el contenido sale de data.js.
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const { el } = B;
  const T = TIENDA;
  const $ = (id) => document.getElementById(id);

  /* =================== PANELES (<dialog>) =================== */
  const origenFoco = new WeakMap();
  B.abrirPanel = (dialogo) => {
    if (dialogo.open) return;
    origenFoco.set(dialogo, document.activeElement);
    dialogo.showModal();
    document.body.classList.add('sin-scroll');
  };
  function prepararDialogos() {
    document.querySelectorAll('dialog').forEach((d) => {
      d.addEventListener('close', () => {
        if (!document.querySelector('dialog[open]')) document.body.classList.remove('sin-scroll');
        if (d.id === 'panel-detalle' && /^#p\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
        const o = origenFoco.get(d);
        if (o && document.contains(o) && typeof o.focus === 'function') o.focus();
      });
      // Clic fuera del contenido (en el fondo) cierra el panel.
      // (Solo si el clic empezó y terminó en el fondo: arrastrar para seleccionar texto no lo cierra).
      let inicio = null;
      d.addEventListener('pointerdown', (e) => { inicio = e.target; });
      d.addEventListener('click', (e) => { if (e.target === d && inicio === d) d.close(); });
      d.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => d.close()));
    });
  }

  /* =================== CABECERA =================== */
  function prepararCabecera() {
    // Franja promocional: rota los mensajes (se detiene con movimiento reducido).
    if (!T.config.modoDemostracion) document.querySelector('.franja__demo').hidden = true;
    const franja = $('franja-texto');
    const mensajes = T.marca.franja.map(B.plantilla);
    let i = 0;
    franja.textContent = mensajes[0];
    if (!B.reducirMovimiento && mensajes.length > 1) {
      setInterval(() => {
        franja.classList.add('saliendo');
        setTimeout(() => { i = (i + 1) % mensajes.length; franja.textContent = mensajes[i]; franja.classList.remove('saliendo'); }, 250);
      }, 4500);
    }

    // Menú móvil
    const btn = $('btn-menu');
    const nav = $('nav-principal');
    const cerrarMenu = () => { nav.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menú'); };
    btn.addEventListener('click', () => {
      const abrir = !nav.classList.contains('abierto');
      nav.classList.toggle('abierto', abrir);
      btn.setAttribute('aria-expanded', String(abrir));
      btn.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
      if (abrir) nav.querySelector('a').focus();
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', cerrarMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('abierto')) { cerrarMenu(); btn.focus(); }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', cerrarMenu);

    // Buscador: en móvil se despliega con un botón.
    const formBuscar = $('form-buscar');
    const btnBuscar = $('btn-buscar');
    btnBuscar.addEventListener('click', () => {
      const abrir = !formBuscar.classList.contains('abierto');
      formBuscar.classList.toggle('abierto', abrir);
      btnBuscar.setAttribute('aria-expanded', String(abrir));
      if (abrir) $('buscar').focus();
    });
    formBuscar.addEventListener('submit', (e) => {
      e.preventDefault();
      estado.busqueda = $('buscar').value.trim();
      pintarCatalogo();
      $('tienda').scrollIntoView({ behavior: B.reducirMovimiento ? 'auto' : 'smooth' });
    });
    let espera;
    $('buscar').addEventListener('input', () => {
      clearTimeout(espera);
      espera = setTimeout(() => { estado.busqueda = $('buscar').value.trim(); pintarCatalogo(); }, 250);
    });

    // Sombra de la cabecera al desplazarse.
    const cab = $('cabecera');
    const sombra = () => cab.classList.toggle('con-sombra', window.scrollY > 8);
    window.addEventListener('scroll', sombra, { passive: true });
    sombra();
  }

  /* =================== MARCA (logo, beneficios, cinta) =================== */
  function prepararMarca() {
    const L = T.marca.logo;
    document.querySelectorAll('[data-logo]').forEach((a) => {
      a.setAttribute('aria-label', `${T.marca.nombre}, inicio`);
      if (L.imagen) a.replaceChildren(el('img', { src: L.imagen, alt: T.marca.nombre, class: 'logo__img' }));
      else a.replaceChildren(L.texto, el('span', { class: 'logo__punto', text: '.' }), L.sufijo ? el('small', { text: L.sufijo }) : null);
    });
    $('beneficios-lista').replaceChildren(...T.marca.beneficios.map((b) => el('li', {},
      B.iconoEl(b.icono), el('span', {}, el('strong', { text: b.titulo }), ` ${B.plantilla(b.texto)}`))));
    const frase = `${T.marca.cinta.join(' ✦ ')} ✦ `;
    $('cinta-pista').replaceChildren(el('span', { text: frase }), el('span', { text: frase }));
  }

  /* =================== HERO Y COLECCIONES =================== */
  function prepararHero() {
    const h = T.marca.hero;
    $('hero-antetitulo').textContent = h.antetitulo;
    $('hero-titulo').replaceChildren(...h.titulo.map((palabra, i) => el('span', { class: `hero__palabra hero__palabra--${i + 1}` }, palabra)));
    $('hero-texto').textContent = h.texto;
    $('hero-boton').firstChild.textContent = `${h.boton} `;
    // Composición: tres prendas destacadas de la colección más reciente.
    $('hero-datos').replaceChildren(
      el('li', {}, el('strong', { text: T.productos.length }), ' prendas'),
      el('li', {}, el('strong', { text: T.colecciones.length }), ' colecciones'),
      el('li', {}, el('strong', { text: T.categorias.length }), ' categorías'));
    const destacados = (h.productos || []).map(B.producto).filter(Boolean).slice(0, 3);
    $('hero-arte').replaceChildren(...destacados.map((p, i) => el('button', {
      type: 'button', class: `hero__prenda hero__prenda--${i + 1}`, 'aria-label': `Ver ${p.nombre}`,
      html: B.ilustracion(p, p.colores[0]), onclick: () => B.abrirDetalle(p.id)
    })));
  }

  function prepararColecciones() {
    $('colecciones-lista').replaceChildren(...T.colecciones.map((c, i) => {
      const prendas = T.productos.filter((p) => p.coleccion === c.id);
      return el('li', { class: 'coleccion', style: `--tono:${c.tono}` },
        el('div', { class: 'coleccion__arte', 'aria-hidden': 'true' },
          ...prendas.slice(0, 3).map((p) => el('span', { class: 'coleccion__prenda', html: B.ilustracion(p, p.colores[0]) }))),
        el('div', { class: 'coleccion__texto' },
          el('p', { class: 'coleccion__numero', text: `0${i + 1} · ${prendas.length} prendas` }),
          el('h3', { class: 'coleccion__nombre', text: c.nombre }),
          el('p', { text: c.descripcion }),
          el('button', { type: 'button', class: 'boton boton--oscuro', onclick: () => {
            Object.assign(estado, filtrosVacios(), { coleccion: c.id });
            sincronizarFormulario(); pintarCatalogo();
            $('tienda').scrollIntoView({ behavior: B.reducirMovimiento ? 'auto' : 'smooth' });
            B.aviso(`Mostrando la colección ${c.nombre}.`, 'info');
          } }, `Ver ${c.nombre}`)));
    }));
    $('pie-colecciones').replaceChildren(...T.colecciones.map((c) => el('li', {},
      el('a', { href: '#colecciones' }, c.nombre))));
  }

  /* =================== CATÁLOGO =================== */
  const filtrosVacios = () => ({ busqueda: '', categoria: 'todas', tallas: new Set(), colores: new Set(), precio: 'todos', coleccion: null });
  const estado = { ...filtrosVacios(), orden: 'relevancia' };
  const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const posTalla = (t) => { const i = T.ordenTallas.indexOf(t); return i === -1 ? 999 : i; };

  function filtrar() {
    const q = normalizar(estado.busqueda);
    const rango = T.rangosPrecio.find((r) => r.id === estado.precio);
    const lista = T.productos.filter((p) => {
      if (q) {
        const texto = normalizar([p.nombre, p.descripcion, B.categoria(p.categoria).nombre, B.coleccion(p.coleccion).nombre, ...p.colores.map((c) => B.color(c).nombre)].join(' '));
        if (!q.split(/\s+/).every((palabra) => texto.includes(palabra))) return false;
      }
      if (estado.categoria !== 'todas' && p.categoria !== estado.categoria) return false;
      if (estado.coleccion && p.coleccion !== estado.coleccion) return false;
      if (estado.tallas.size && !p.tallas.some((t) => estado.tallas.has(t))) return false;
      if (estado.colores.size && !p.colores.some((c) => estado.colores.has(c))) return false;
      if ((rango.min > 0 && p.precio <= rango.min) || p.precio > rango.max) return false;
      return true;
    });
    const ordenes = {
      relevancia: (a, b) => a.relevancia - b.relevancia,
      'precio-asc': (a, b) => a.precio - b.precio,
      'precio-desc': (a, b) => b.precio - a.precio,
      nuevos: (a, b) => b.lanzamiento.localeCompare(a.lanzamiento)
    };
    return lista.sort(ordenes[estado.orden]);
  }

  const ETIQUETAS = { nuevo: 'Nuevo', 'edicion-limitada': 'Edición limitada', 'mas-vendido': 'Más vendido' };
  function etiquetasDe(p) {
    const lista = [];
    if (p.disponibilidad === 'agotado') lista.push(['Agotado', 'agotado']);
    if (p.precioAnterior) lista.push([`−${Math.round((1 - p.precio / p.precioAnterior) * 100)} %`, 'promo']);
    p.etiquetas.filter((e) => ETIQUETAS[e]).forEach((e) => lista.push([ETIQUETAS[e], e]));
    if (p.disponibilidad === 'pocas') lista.push(['Pocas unidades', 'pocas']);
    return lista.slice(0, 2);
  }
  const precioUI = (p, clase = 'precio') => el('p', { class: clase },
    el('span', { class: `${clase}__actual`, text: B.cop(p.precio) }),
    p.precioAnterior ? el('s', { class: `${clase}__anterior`, 'aria-label': `Antes ${B.cop(p.precioAnterior)}` }, B.cop(p.precioAnterior)) : null);

  function tarjeta(p) {
    const agotado = p.disponibilidad === 'agotado';
    const directo = p.tallas.length === 1 && p.colores.length === 1;
    return el('li', { class: `tarjeta${agotado ? ' tarjeta--agotada' : ''}`, style: `--tono:${B.coleccion(p.coleccion).tono}` },
      el('div', { class: 'tarjeta__media' },
        el('button', { type: 'button', class: 'tarjeta__ver', tabindex: '-1', 'aria-hidden': 'true', html: B.ilustracion(p, p.colores[0]), onclick: () => B.abrirDetalle(p.id) }),
        el('ul', { class: 'tarjeta__etiquetas' }, ...etiquetasDe(p).map(([t, c]) => el('li', { class: `etiqueta etiqueta--${c}` }, t))),
        B.botonFavorito(p)),
      el('div', { class: 'tarjeta__cuerpo' },
        el('p', { class: 'tarjeta__categoria', text: `${B.categoria(p.categoria).nombre} · ${B.coleccion(p.coleccion).nombre}` }),
        el('h3', { class: 'tarjeta__nombre' }, el('button', { type: 'button', class: 'tarjeta__enlace', onclick: () => B.abrirDetalle(p.id) }, p.nombre)),
        precioUI(p),
        el('div', { class: 'tarjeta__pie' },
          el('ul', { class: 'puntos', 'aria-label': `Colores: ${p.colores.map((c) => B.color(c).nombre).join(', ')}` },
            ...p.colores.map((c) => el('li', { class: 'punto', style: `--c:${B.color(c).hex}`, title: B.color(c).nombre }))),
          el('button', {
            type: 'button', class: 'boton boton--pequeno tarjeta__anadir', disabled: agotado,
            'aria-label': agotado ? `${p.nombre} agotado` : directo ? `Añadir ${p.nombre} al carrito` : `Elegir talla y color de ${p.nombre}`,
            onclick: () => {
              if (!directo) return B.abrirDetalle(p.id);
              const r = B.carrito.agregar(p.id, p.colores[0], p.tallas[0], 1);
              B.aviso(r.mensaje, r.ok ? 'ok' : 'error');
            }
          }, agotado ? 'Agotado' : directo ? 'Añadir' : 'Elegir talla'))));
  }

  function pintarCatalogo() {
    const lista = filtrar();
    $('grid-productos').replaceChildren(...lista.map(tarjeta));
    $('catalogo-vacio').hidden = lista.length > 0;
    $('resultado-cantidad').textContent = `${lista.length} ${lista.length === 1 ? 'producto' : 'productos'}`;
    pintarChips();
  }

  function pintarChips() {
    const chips = [];
    const quitar = (texto, accion) => chips.push(el('li', {}, el('button', { type: 'button', class: 'chip', 'aria-label': `Quitar filtro ${texto}`, onclick: () => { accion(); sincronizarFormulario(); pintarCatalogo(); $('resultado-cantidad').focus(); } },
      texto, el('span', { 'aria-hidden': 'true', text: ' ×' }))));
    if (estado.busqueda) quitar(`“${estado.busqueda}”`, () => { estado.busqueda = ''; $('buscar').value = ''; });
    if (estado.coleccion) quitar(`Colección ${B.coleccion(estado.coleccion).nombre}`, () => { estado.coleccion = null; });
    if (estado.categoria !== 'todas') quitar(B.categoria(estado.categoria).nombre, () => { estado.categoria = 'todas'; });
    estado.tallas.forEach((t) => quitar(`Talla ${t}`, () => estado.tallas.delete(t)));
    estado.colores.forEach((c) => quitar(B.color(c).nombre, () => estado.colores.delete(c)));
    if (estado.precio !== 'todos') quitar(T.rangosPrecio.find((r) => r.id === estado.precio).nombre, () => { estado.precio = 'todos'; });
    $('filtros-activos').replaceChildren(...chips);
    $('filtros-activos').hidden = chips.length === 0;
    const n = chips.length;
    $('filtros-contador').textContent = n ? ` (${n})` : '';
  }

  function construirFiltros() {
    const grupo = (titulo, ...hijos) => el('fieldset', { class: 'filtro' }, el('legend', { class: 'filtro__titulo', text: titulo }), ...hijos);
    const opcion = (tipo, nombre, valor, texto, extra = {}) => el('label', { class: `filtro__opcion${extra.clase ? ` ${extra.clase}` : ''}`, style: extra.style || null },
      el('input', { type: tipo, name: nombre, value: valor }), el('span', { text: texto }));
    const tallasUsadas = [...new Set(T.productos.flatMap((p) => p.tallas))].sort((a, b) => posTalla(a) - posTalla(b));
    const coloresUsados = Object.keys(T.colores).filter((c) => T.productos.some((p) => p.colores.includes(c)));
    $('filtros-form').replaceChildren(
      grupo('Categoría', opcion('radio', 'categoria', 'todas', 'Todas'), ...T.categorias.map((c) => opcion('radio', 'categoria', c.id, c.nombre))),
      grupo('Talla', el('div', { class: 'filtro__pastillas' }, ...tallasUsadas.map((t) => opcion('checkbox', 'talla', t, t, { clase: 'pastilla' })))),
      grupo('Color', el('div', { class: 'filtro__colores' }, ...coloresUsados.map((c) => opcion('checkbox', 'color', c, B.color(c).nombre, { clase: 'muestra', style: `--c:${B.color(c).hex}` })))),
      grupo('Precio', ...T.rangosPrecio.map((r) => opcion('radio', 'precio', r.id, r.nombre))));
    sincronizarFormulario();
  }

  function sincronizarFormulario() {
    const f = $('filtros-form');
    f.querySelectorAll('input[name="categoria"]').forEach((i) => { i.checked = i.value === estado.categoria; });
    f.querySelectorAll('input[name="talla"]').forEach((i) => { i.checked = estado.tallas.has(i.value); });
    f.querySelectorAll('input[name="color"]').forEach((i) => { i.checked = estado.colores.has(i.value); });
    f.querySelectorAll('input[name="precio"]').forEach((i) => { i.checked = i.value === estado.precio; });
    $('orden').value = estado.orden;
    $('buscar').value = estado.busqueda;
  }

  function prepararCatalogo() {
    construirFiltros();
    $('filtros-form').addEventListener('change', (e) => {
      const { name, value, checked } = e.target;
      if (name === 'categoria') estado.categoria = value;
      if (name === 'precio') estado.precio = value;
      if (name === 'talla') checked ? estado.tallas.add(value) : estado.tallas.delete(value);
      if (name === 'color') checked ? estado.colores.add(value) : estado.colores.delete(value);
      pintarCatalogo();
    });
    $('orden').addEventListener('change', (e) => { estado.orden = e.target.value; pintarCatalogo(); });
    const limpiar = () => { Object.assign(estado, filtrosVacios()); sincronizarFormulario(); pintarCatalogo(); B.aviso('Filtros borrados.', 'info'); };
    $('filtros-limpiar').addEventListener('click', limpiar);
    $('vacio-limpiar').addEventListener('click', limpiar);

    // Panel de filtros en móvil (fuera de pantalla).
    const panel = $('filtros');
    const btn = $('btn-filtros');
    const cerrar = () => { panel.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('sin-scroll'); };
    btn.addEventListener('click', () => {
      panel.classList.add('abierto'); btn.setAttribute('aria-expanded', 'true'); document.body.classList.add('sin-scroll');
      $('filtros-cerrar').focus();
    });
    $('filtros-cerrar').addEventListener('click', () => { cerrar(); btn.focus(); });
    $('filtros-aplicar').addEventListener('click', () => { cerrar(); $('resultado-cantidad').focus(); });
    $('filtros-fondo').addEventListener('click', cerrar);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('abierto')) { cerrar(); btn.focus(); } });
    window.matchMedia('(min-width: 960px)').addEventListener('change', cerrar);
    pintarCatalogo();
  }

  /* =================== DETALLE DE PRODUCTO =================== */
  const DISPONIBILIDAD = {
    disponible: ['Disponible', 'ok'],
    pocas: ['Pocas unidades disponibles', 'aviso'],
    agotado: ['Agotado por ahora', 'error']
  };

  B.abrirDetalle = (id) => {
    const p = B.producto(id);
    if (!p) return;
    const sel = { color: p.colores.length === 1 ? p.colores[0] : null, talla: p.tallas.length === 1 ? p.tallas[0] : null, cantidad: 1, vista: 'frente' };
    const agotado = p.disponibilidad === 'agotado';
    const vista = el('div', { class: 'detalle__vista', style: `--tono:${B.coleccion(p.coleccion).tono}` });
    const miniaturas = el('div', { class: 'detalle__miniaturas', role: 'group', 'aria-label': 'Vistas del producto' });
    const textoColor = el('span', { class: 'detalle__seleccion' });
    const valorCantidad = el('span', { class: 'cantidad__valor', 'aria-live': 'polite', text: '1' });
    const error = el('p', { class: 'detalle__error', role: 'alert' });
    const VISTAS = [['frente', 'Frente'], ['espalda', 'Espalda'], ['detalle', 'Detalle']];
    const esAccesorio = p.categoria === 'accesorios';

    function pintarVista() {
      const color = sel.color || p.colores[0];
      vista.innerHTML = B.ilustracion(p, color, sel.vista);
      miniaturas.replaceChildren(...VISTAS.filter(([v]) => !(esAccesorio && v === 'espalda')).map(([v, nombre]) => el('button', {
        type: 'button', class: 'miniatura', 'aria-pressed': String(sel.vista === v), 'aria-label': `Ver ${nombre.toLowerCase()}`,
        style: `--tono:${B.coleccion(p.coleccion).tono}`, html: B.ilustracion(p, color, v),
        onclick: () => { sel.vista = v; pintarVista(); miniaturas.querySelector(`[aria-label="Ver ${nombre.toLowerCase()}"]`).focus(); }
      })));
      textoColor.textContent = sel.color ? B.color(sel.color).nombre : 'elige uno';
    }

    const colores = el('fieldset', { class: 'variante' },
      el('legend', {}, 'Color: ', textoColor),
      el('div', { class: 'variante__colores' }, ...p.colores.map((c) => el('label', { class: 'muestra muestra--grande', style: `--c:${B.color(c).hex}` },
        el('input', { type: 'radio', name: 'detalle-color', value: c, checked: sel.color === c, disabled: agotado,
          onchange: () => { sel.color = c; error.textContent = ''; pintarVista(); } }),
        el('span', { text: B.color(c).nombre })))));
    const tallas = el('fieldset', { class: 'variante' },
      el('legend', {}, 'Talla', p.tallas.length > 1 ? el('a', { href: '#guia-tallas', class: 'variante__guia', onclick: (e) => { e.preventDefault(); $('guia-tallas').open = true; $('guia-tallas').scrollIntoView({ block: 'nearest' }); } }, 'Guía de tallas') : null),
      el('div', { class: 'filtro__pastillas' }, ...p.tallas.map((t) => el('label', { class: 'filtro__opcion pastilla' },
        el('input', { type: 'radio', name: 'detalle-talla', value: t, checked: sel.talla === t, disabled: agotado,
          onchange: () => { sel.talla = t; error.textContent = ''; } }),
        el('span', { text: t })))));

    const menos = el('button', { type: 'button', class: 'cantidad__btn', 'aria-label': 'Restar una unidad', html: B.icono('menos'), disabled: true });
    const mas = el('button', { type: 'button', class: 'cantidad__btn', 'aria-label': 'Sumar una unidad', html: B.icono('mas'), disabled: agotado });
    const cambiar = (d) => {
      sel.cantidad = Math.min(Math.max(1, sel.cantidad + d), T.config.cantidadMaxima);
      valorCantidad.textContent = sel.cantidad;
      menos.disabled = sel.cantidad <= 1;
      mas.disabled = sel.cantidad >= T.config.cantidadMaxima;
    };
    menos.addEventListener('click', () => cambiar(-1));
    mas.addEventListener('click', () => cambiar(1));

    const anadir = el('button', { type: 'button', class: 'boton boton--lima boton--ancho', disabled: agotado, onclick: () => {
      const faltan = [!sel.color && 'un color', !sel.talla && 'una talla'].filter(Boolean);
      if (faltan.length) {
        error.textContent = `Elige ${faltan.join(' y ')} para añadir al carrito.`;
        (faltan[0] === 'un color' ? colores : tallas).querySelector('input').focus();
        return;
      }
      const r = B.carrito.agregar(p.id, sel.color, sel.talla, sel.cantidad);
      if (r.ok) { $('panel-detalle').close(); B.abrirPanel($('panel-carrito')); }
      B.aviso(r.mensaje, r.ok ? 'ok' : 'error');
    } }, el('span', { html: B.icono('bolsa') }), agotado ? 'Agotado' : 'Añadir al carrito');

    const [textoDisp, claseDisp] = DISPONIBILIDAD[p.disponibilidad];
    const relacionados = T.productos
      .filter((x) => x.id !== p.id && (x.categoria === p.categoria || x.coleccion === p.coleccion))
      .sort((a, b) => (b.categoria === p.categoria) - (a.categoria === p.categoria) || a.relevancia - b.relevancia)
      .slice(0, 4);

    $('detalle-contenido').replaceChildren(
      el('div', { class: 'detalle' },
        el('div', { class: 'detalle__galeria' }, vista, miniaturas),
        el('div', { class: 'detalle__info' },
          el('p', { class: 'detalle__ruta', text: `${B.categoria(p.categoria).nombre} · Colección ${B.coleccion(p.coleccion).nombre} · Ref. ${p.id}` }),
          el('h2', { id: 'detalle-titulo', class: 'detalle__nombre', text: p.nombre }),
          precioUI(p, 'precio-grande'),
          el('p', { class: `disponibilidad disponibilidad--${claseDisp}` }, el('span', { class: 'disponibilidad__punto', 'aria-hidden': 'true' }), textoDisp),
          el('p', { class: 'detalle__descripcion', text: p.descripcion }),
          colores, tallas,
          el('div', { class: 'detalle__compra' },
            el('div', { class: 'cantidad cantidad--grande', role: 'group', 'aria-label': 'Cantidad' }, menos, valorCantidad, mas),
            anadir, B.botonFavorito(p, 'btn-fav btn-fav--grande')),
          error,
          el('div', { class: 'detalle__acordeon' },
            el('details', { id: 'guia-tallas' }, el('summary', {}, 'Guía de tallas'),
              el('p', { text: esAccesorio ? 'Talla única ajustable.' : 'Nuestro corte es amplio. Si te gusta el ajuste al cuerpo, elige una talla menos. Medidas detalladas: ejemplo para personalizar.' })),
            el('details', {}, el('summary', {}, 'Envíos'),
              el('p', { text: `Envío estándar de 3 a 5 días hábiles (${B.cop(T.config.metodosEntrega[0].costo)}). Gratis desde ${B.cop(T.config.envioGratisDesde)}. Condiciones demostrativas.` })),
            el('details', {}, el('summary', {}, 'Cambios y devoluciones'),
              el('p', { text: `Cambios gratis durante ${T.config.diasCambio} días si la prenda no se ha usado y conserva sus etiquetas. Condición demostrativa: cada tienda define la suya según el Estatuto del Consumidor (Ley 1480 de 2011).` }))))),
      relacionados.length ? el('section', { class: 'relacionados', 'aria-labelledby': 'relacionados-titulo' },
        el('h3', { id: 'relacionados-titulo', class: 'relacionados__titulo', text: 'También te puede gustar' }),
        el('ul', { class: 'relacionados__lista' }, ...relacionados.map((r) => el('li', {},
          el('button', { type: 'button', class: 'relacionado', style: `--tono:${B.coleccion(r.coleccion).tono}`, onclick: () => B.abrirDetalle(r.id) },
            el('span', { class: 'relacionado__img', html: B.ilustracion(r, r.colores[0]) }),
            el('span', { class: 'relacionado__nombre', text: r.nombre }),
            el('span', { class: 'relacionado__precio', text: B.cop(r.precio) })))))) : null);

    pintarVista();
    const dialogo = $('panel-detalle');
    $('detalle-titulo').setAttribute('tabindex', '-1');
    if (!dialogo.open) B.abrirPanel(dialogo);
    dialogo.scrollTop = 0;
    $('detalle-titulo').focus();
    // Enlace directo al producto: index.html#p/BRV-001 (se puede compartir).
    history.replaceState(null, '', `#p/${p.id}`);
  };

  /* =================== NOSOTROS, NEWSLETTER Y PIE =================== */
  function prepararNosotros() {
    const h = T.marca.historia;
    $('nosotros-titulo').textContent = h.titulo;
    $('nosotros-parrafos').replaceChildren(...h.parrafos.map((t) => el('p', { text: t })));
    $('nosotros-pilares').replaceChildren(...h.pilares.map((p) => el('li', { class: 'pilar' }, el('strong', { text: p.titulo }), el('span', { text: p.texto }))));
    $('nosotros-cifras').replaceChildren(...h.cifras.map((c) => el('li', { class: 'cifra' }, el('strong', { text: c.valor }), el('span', { text: c.texto }))));
    $('nosotros-arte').innerHTML = (h.productos || []).map(B.producto).filter(Boolean).map((p, i) => `<span class="nosotros__prenda nosotros__prenda--${i + 1}">${B.ilustracion(p, p.colores[p.colores.length > 1 ? 1 : 0])}</span>`).join('');
  }

  function prepararNewsletter() {
    const form = $('form-newsletter');
    const campo = $('nl-correo');
    const msj = $('nl-mensaje');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = campo.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        campo.setAttribute('aria-invalid', 'true');
        msj.className = 'newsletter__mensaje newsletter__mensaje--error';
        msj.textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
        campo.focus();
        return;
      }
      campo.setAttribute('aria-invalid', 'false');
      msj.className = 'newsletter__mensaje';
      // Honesto: no se registra nada. Una tienda real conecta Mailchimp, Brevo o similar.
      msj.textContent = 'Demostración: tu correo NO se registró ni se envió a ningún lugar. En una tienda real este formulario se conecta a un servicio como Mailchimp o Brevo.';
      form.reset();
    });
  }

  function prepararPie() {
    const c = T.marca.contacto;
    $('pie-correo').textContent = c.correo;
    $('pie-correo').href = `mailto:${c.correo}`;
    $('pie-whatsapp').textContent = c.whatsapp;
    $('pie-whatsapp').href = `https://wa.me/${c.whatsappEnlace}`;
    $('pie-direccion').textContent = c.direccion;
    $('pie-horario').textContent = c.horario;
    $('pie-redes').replaceChildren(...T.marca.redes.map((r) => el('li', {},
      el('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${r.nombre} (sitio general; la marca es ficticia, se abre en otra pestaña)` }, r.nombre))));
    $('pie-anio').textContent = new Date().getFullYear();
  }

  /* =================== INICIO =================== */
  document.addEventListener('DOMContentLoaded', () => B.fuente.listo.then(() => {
    if (B.fuente.error) B.aviso(`No se pudo cargar el catálogo en línea; se muestra el catálogo base. (${B.fuente.error})`, 'error');
    prepararDialogos();
    prepararCabecera();
    prepararHero();
    prepararCatalogo();
    prepararColecciones();
    prepararNosotros();
    prepararNewsletter();
    prepararPie();
    prepararMarca();
    // Enlace directo a un producto (#p/BRV-001).
    const abrirDesdeEnlace = () => {
      const m = location.hash.match(/^#p\/([\w-]+)$/);
      if (m && B.producto(m[1])) B.abrirDetalle(m[1]);
    };
    abrirDesdeEnlace();
    window.addEventListener('hashchange', abrirDesdeEnlace);
  }));
})();
