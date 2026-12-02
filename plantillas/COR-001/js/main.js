/* =====================================================================
   COR-001 · LÓGICA DE LA PÁGINA
   JSA Ztudio · Biblioteca de soluciones digitales
   ---------------------------------------------------------------------
   Este archivo NO se edita para personalizar un cliente.
   Lee los datos de js/data.js (SITE_DATA) y construye cada sección.
   Organización:
     1. Utilidades e iconos
     2. Render de secciones (una función por sección)
     3. Componentes interactivos (menú, encabezado, filtros, modal,
        acordeón, contadores, aparición al desplazarse, formulario)
     4. Arranque
   ===================================================================== */

(() => {
  'use strict';

  if (typeof SITE_DATA === 'undefined') {
    console.error('COR-001: no se encontró SITE_DATA. Revise que js/data.js cargue antes de js/main.js.');
    return;
  }
  const D = SITE_DATA;
  const esDemo = Boolean(D.config && D.config.modoDemostracion);
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     1. UTILIDADES E ICONOS
     ------------------------------------------------------------------ */

  const $ = (id) => document.getElementById(id);

  /**
   * Crea un elemento con atributos y contenido.
   * Usa textContent (no innerHTML) para que los datos nunca se
   * interpreten como código.
   */
  function crear(etiqueta, atributos = {}, ...hijos) {
    const el = document.createElement(etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) {
      if (valor === false || valor == null) continue;
      if (clave === 'class') el.className = valor;
      else if (clave === 'text') el.textContent = valor;
      else if (clave.startsWith('on') && typeof valor === 'function') el.addEventListener(clave.slice(2), valor);
      else el.setAttribute(clave, valor === true ? '' : valor);
    }
    for (const hijo of hijos.flat()) {
      if (hijo == null || hijo === false) continue;
      el.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
    }
    return el;
  }

  function texto(id, valor) {
    const el = $(id);
    if (el) el.textContent = valor ?? '';
  }

  const iniciales = (nombre) =>
    nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

  const enlaceWhatsApp = (mensaje) =>
    `https://wa.me/${encodeURIComponent(D.whatsapp.numero)}?text=${encodeURIComponent(mensaje)}`;

  const marcaDemo = (textoMarca = 'Demostrativo') =>
    esDemo ? crear('span', { class: 'marca-demo', text: textoMarca }) : null;

  const dosDigitos = (n) => String(n).padStart(2, '0');

  /* Iconos de línea (24×24, trazo). Las claves se eligen en data.js. */
  const ICONOS = {
    lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    codigo: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    engranaje: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    personas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.2 5 2.3 5 5.8"/>',
    escudo: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    marca: '<path d="M2 20L9.5 8l4 6 3-4.5L22 20z"/>'
  };

  /** Devuelve un SVG de icono (contenido fijo del propio código, no de los datos). */
  function icono(nombre, clase = 'icono') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', clase);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = ICONOS[nombre] || ICONOS.chat;
    return svg;
  }

  /* ------------------------------------------------------------------
     2. RENDER DE SECCIONES
     ------------------------------------------------------------------ */

  function renderGeneral() {
    document.documentElement.lang = D.config.idioma || 'es';
    $('franja-demo').hidden = !esDemo;
    document.querySelectorAll('[data-solo-demo]').forEach((el) => { el.hidden = !esDemo; });

    // Marca: imagen del cliente o logotipo tipográfico (símbolo + nombre corto)
    const marca = $('marca');
    marca.textContent = '';
    if (D.empresa.logo) {
      marca.append(crear('img', { src: D.empresa.logo, alt: D.empresa.logoAlt || D.empresa.nombreComercial, width: 180, height: 40 }));
    } else {
      marca.append(icono('marca', 'marca__simbolo'),
        crear('span', { class: 'marca__texto', text: D.empresa.nombreCorto || D.empresa.nombreComercial }));
    }
    marca.setAttribute('aria-label', `${D.empresa.nombreComercial}: ir al inicio`);
  }

  function renderHero() {
    const h = D.hero;
    texto('hero-antetitulo', h.antetitulo);
    texto('hero-titulo', h.titulo);
    texto('hero-descripcion', h.descripcion);
    texto('hero-propuesta', h.propuestaValor);
    texto('hero-btn-servicios', h.botonServicios);
    texto('hero-btn-contacto', h.botonContacto);
    $('hero-pasos').replaceChildren(...(h.pasos || []).map((p, i) =>
      crear('li', {}, crear('span', { class: 'hero__paso-num', text: dosDigitos(i + 1) }), p)));
    if (h.imagen) {
      $('hero-imagen').replaceChildren(crear('img', { src: h.imagen, alt: h.imagenAlt || '', width: 1600, height: 1000, fetchpriority: 'high' }));
    }
  }

  function renderNosotros() {
    const n = D.nosotros;
    texto('nosotros-presentacion', n.presentacion);
    texto('nosotros-mision', n.mision);
    texto('nosotros-vision', n.vision);
    $('nosotros-historia').replaceChildren(...n.historia.map((p) => crear('p', { text: p })));
    $('nosotros-hitos').replaceChildren(...(n.hitos || []).map((h) =>
      crear('li', { class: 'linea-tiempo__item' },
        crear('span', { class: 'linea-tiempo__anio', text: h.anio }),
        crear('span', { class: 'linea-tiempo__texto', text: h.texto }))));
    $('nosotros-imagen').replaceChildren(n.imagen
      ? crear('img', { src: n.imagen, alt: n.imagenAlt || '', loading: 'lazy', width: 1000, height: 1200 })
      : '');
    $('nosotros-imagen').hidden = !n.imagen;
    $('nosotros-valores').replaceChildren(...n.valores.map((v, i) =>
      crear('li', { class: 'valor' },
        crear('span', { class: 'valor__num', text: dosDigitos(i + 1) }),
        crear('h4', { class: 'valor__nombre', text: v.nombre }),
        crear('p', { text: v.descripcion }))));
    $('nosotros-diferenciadores').replaceChildren(...n.diferenciadores.map((d) => crear('li', { text: d })));
  }

  function renderIndicadores() {
    $('lista-indicadores').replaceChildren(...D.indicadores.map((ind) => {
      const final = `${ind.prefijo || ''}${ind.valor.toLocaleString('es-CO')}${ind.sufijo || ''}`;
      // El texto final siempre está en el HTML para lectores de pantalla;
      // la animación solo cambia lo que se ve.
      return crear('li', { class: 'indicador' },
        crear('span', {
          class: 'indicador__numero', 'data-valor': ind.valor,
          'data-prefijo': ind.prefijo || '', 'data-sufijo': ind.sufijo || '', 'aria-hidden': 'true'
        }, final),
        crear('span', { class: 'sr', text: final }),
        crear('span', { class: 'indicador__etiqueta', text: ind.etiqueta }));
    }));
  }

  function renderServicios() {
    const select = $('f-servicio');
    select.replaceChildren(select.options[0], ...D.servicios.map((s) => crear('option', { value: s.id, text: s.nombre })));
    select.append(crear('option', { value: 'otro', text: 'Otro / no estoy seguro' }));

    $('lista-servicios').replaceChildren(...D.servicios.map((s, i) =>
      crear('li', { class: 'servicio', id: `servicio-${s.id}` },
        crear('span', { class: 'servicio__num', 'aria-hidden': 'true', text: dosDigitos(i + 1) }),
        crear('div', { class: 'servicio__titulo' },
          crear('span', { class: 'servicio__icono' }, icono(s.icono)),
          crear('h3', { text: s.nombre })),
        crear('div', { class: 'servicio__cuerpo' },
          crear('p', { text: s.descripcion }),
          crear('p', { class: 'servicio__beneficio' }, crear('strong', { text: 'Beneficio: ' }), s.beneficio),
          crear('p', { class: 'nota', text: s.complemento })),
        crear('a', {
          class: 'enlace-flecha', href: '#contacto', 'data-servicio': s.id,
          'aria-label': `Consultar sobre ${s.nombre}`,
          onclick: () => preseleccionarServicio(s.id)
        }, 'Consultar'))));
  }

  /** Lleva al formulario con el servicio ya elegido. */
  function preseleccionarServicio(id) {
    $('f-servicio').value = id;
    limpiarError('servicio');
    setTimeout(() => {
      const primero = ['f-nombre', 'f-correo', 'f-telefono', 'f-mensaje'].map($).find((c) => !c.value);
      (primero || $('f-mensaje')).focus({ preventScroll: true });
    }, 50);
  }

  /* ---------- Portafolio ---------- */
  let filtroActual = 'Todos';

  function renderProyectos() {
    const categorias = ['Todos', ...D.categoriasProyectos];
    $('filtros-proyectos').replaceChildren(...categorias.map((cat) =>
      crear('button', {
        type: 'button', class: 'filtro', 'data-categoria': cat,
        'aria-pressed': String(cat === filtroActual),
        onclick: () => aplicarFiltro(cat)
      }, cat)));

    $('lista-proyectos').replaceChildren(...D.proyectos.map((p) =>
      crear('li', { class: 'proyecto', 'data-categoria': p.categoria },
        crear('div', { class: 'proyecto__imagen' },
          p.imagen
            ? crear('img', { src: p.imagen, alt: p.imagenAlt ? `${p.imagenAlt}: ${p.nombre}` : '', loading: 'lazy', width: 1200, height: 900 })
            : crear('span', { class: 'proyecto__inicial', 'aria-hidden': 'true', text: p.categoria[0] })),
        crear('div', { class: 'proyecto__info' },
          crear('p', { class: 'proyecto__categoria', text: `${p.categoria} · ${p.anio}` }),
          crear('h3', { class: 'proyecto__nombre', text: p.nombre }),
          crear('p', { class: 'proyecto__descripcion', text: p.descripcion }),
          marcaDemo('Proyecto demostrativo'),
          crear('button', {
            type: 'button', class: 'enlace-flecha enlace-flecha--boton',
            'aria-haspopup': 'dialog', 'aria-label': `Ver detalles de ${p.nombre}`,
            onclick: (e) => abrirModalProyecto(p, e.currentTarget)
          }, 'Ver detalles')))));

    aplicarFiltro(filtroActual);
  }

  /** Muestra solo los proyectos de la categoría elegida y marca el primero como destacado. */
  function aplicarFiltro(categoria) {
    filtroActual = categoria;
    let visibles = 0;
    document.querySelectorAll('#lista-proyectos > li').forEach((li) => {
      const mostrar = categoria === 'Todos' || li.dataset.categoria === categoria;
      li.hidden = !mostrar;
      li.classList.toggle('proyecto--destacado', mostrar && visibles === 0);
      if (mostrar) visibles++;
    });
    document.querySelectorAll('#filtros-proyectos .filtro').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.categoria === categoria));
    });
    texto('estado-filtro', visibles === 0
      ? `No hay proyectos en la categoría ${categoria}.`
      : `Mostrando ${visibles} ${visibles === 1 ? 'proyecto' : 'proyectos'}${categoria === 'Todos' ? '' : ` de ${categoria}`}.`);
  }

  function renderEquipo() {
    $('lista-equipo').replaceChildren(...D.equipo.map((m) =>
      crear('li', { class: 'persona' },
        crear('div', { class: 'persona__foto' },
          m.foto
            ? crear('img', { src: m.foto, alt: `Retrato ilustrado de ${m.nombre}`, loading: 'lazy', width: 800, height: 1000 })
            : crear('span', { class: 'persona__iniciales', 'aria-hidden': 'true', text: iniciales(m.nombre) })),
        crear('p', { class: 'persona__cargo', text: m.cargo }),
        crear('h3', { class: 'persona__nombre', text: m.nombre }),
        crear('p', { class: 'persona__especialidad' }, crear('strong', { text: 'Especialidad: ' }), m.especialidad),
        crear('p', { class: 'persona__descripcion', text: m.descripcion }))));
  }

  function renderTestimonios() {
    $('lista-testimonios').replaceChildren(...D.testimonios.map((t, i) =>
      crear('li', { class: `testimonio${i === 0 ? ' testimonio--principal' : ''}` },
        crear('figure', {},
          crear('blockquote', {}, crear('p', { text: t.comentario })),
          crear('figcaption', {},
            crear('span', { class: 'testimonio__avatar', 'aria-hidden': 'true', text: iniciales(t.nombre) }),
            crear('span', {},
              crear('strong', { text: t.nombre }), crear('br'),
              crear('span', { class: 'testimonio__empresa', text: t.empresa }), crear('br'),
              crear('span', { class: 'testimonio__servicio', text: `Servicio: ${t.servicio}` })))),
        marcaDemo('Testimonio de demostración'))));
  }

  /* ---------- Acordeón de preguntas frecuentes ---------- */
  function renderPreguntas() {
    $('acordeon-faq').replaceChildren(...D.preguntasFrecuentes.map((faq, i) => {
      const idBoton = `faq-boton-${i}`;
      const idPanel = `faq-panel-${i}`;
      return crear('div', { class: 'acordeon__item' },
        crear('h3', { class: 'acordeon__titulo' },
          crear('button', {
            type: 'button', class: 'acordeon__boton', id: idBoton,
            'aria-expanded': 'false', 'aria-controls': idPanel,
            onclick: () => alternarPregunta(i)
          }, crear('span', { text: faq.pregunta }), crear('span', { class: 'acordeon__icono', 'aria-hidden': 'true' }))),
        crear('div', { class: 'acordeon__panel', id: idPanel, role: 'region', 'aria-labelledby': idBoton, hidden: true },
          crear('p', { text: faq.respuesta })));
    }));
  }

  function alternarPregunta(indice, forzar) {
    const botones = document.querySelectorAll('#acordeon-faq .acordeon__boton');
    const boton = botones[indice];
    const abrir = forzar ?? boton.getAttribute('aria-expanded') !== 'true';
    if (abrir && !D.config.faqPermitirVarias) {
      botones.forEach((b, j) => { if (j !== indice) cambiarPregunta(b, false); });
    }
    cambiarPregunta(boton, abrir);
  }

  function cambiarPregunta(boton, abierta) {
    boton.setAttribute('aria-expanded', String(abierta));
    $(boton.getAttribute('aria-controls')).hidden = !abierta;
  }

  /* ---------- Contacto, redes y pie ---------- */
  function listaRedes(idLista) {
    $(idLista).replaceChildren(...D.redes.filter((r) => r.url).map((r) =>
      crear('li', {}, crear('a', {
        href: r.url, target: '_blank', rel: 'noopener',
        'aria-label': `${r.nombre} de ${D.empresa.nombreComercial}${esDemo ? ' (enlace de demostración)' : ''} (abre en otra pestaña)`
      }, r.nombre, esDemo ? ' (demo)' : ''))));
  }

  function renderContacto() {
    const c = D.contacto;
    const fila = (titulo, ...contenido) => [crear('dt', { text: titulo }), crear('dd', {}, ...contenido)];
    $('datos-contacto').replaceChildren(
      ...fila('Correo', crear('a', { href: `mailto:${c.correo}`, text: c.correo })),
      ...fila('Teléfono', crear('a', { href: `tel:${c.telefonoEnlace}`, text: c.telefono })),
      ...fila('Oficina', `${c.direccion}, ${c.ciudad}`, crear('br'),
        c.mapaUrl ? crear('a', { href: c.mapaUrl, target: '_blank', rel: 'noopener', text: 'Ver en el mapa (abre en otra pestaña)' }) : null)
    );
    $('horarios').replaceChildren(...c.horarios.map((h) => crear('li', { text: h })));
    listaRedes('redes-contacto');

    const wa = D.whatsapp;
    const btnContacto = $('whatsapp-contacto');
    const flotante = $('whatsapp-flotante');
    if (wa && wa.activo && wa.numero) {
      const url = enlaceWhatsApp(wa.mensaje);
      btnContacto.href = url;
      btnContacto.textContent = wa.textoBoton;
      btnContacto.setAttribute('aria-label', `${wa.textoBoton} (abre WhatsApp en otra pestaña)`);
      flotante.href = url;
      flotante.hidden = false;
      flotante.setAttribute('aria-label', 'Escribir por WhatsApp (abre en otra pestaña)');
    } else {
      btnContacto.closest('p').remove();
      flotante.remove();
    }
  }

  function renderPie() {
    const e = D.empresa;
    const c = D.contacto;
    texto('pie-nombre', e.nombreComercial);
    texto('pie-descripcion', e.descripcionCorta);
    $('pie-contacto').replaceChildren(
      crear('li', {}, crear('a', { href: `mailto:${c.correo}`, text: c.correo })),
      crear('li', {}, crear('a', { href: `tel:${c.telefonoEnlace}`, text: c.telefono })),
      crear('li', { text: c.ciudad }));
    listaRedes('redes-pie');
    texto('pie-copy', `© ${new Date().getFullYear()} ${e.nombreLegal}${e.nit ? ` · NIT ${e.nit}` : ''}. Todos los derechos reservados.${esDemo ? ' Sitio demostrativo: empresa ficticia.' : ''}`);
  }

  /* ------------------------------------------------------------------
     3. COMPONENTES INTERACTIVOS
     ------------------------------------------------------------------ */

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    const boton = $('menu-boton');
    const nav = $('menu-principal');
    const abrir = (si) => {
      boton.setAttribute('aria-expanded', String(si));
      nav.classList.toggle('nav--abierto', si);
      document.body.classList.toggle('menu-abierto', si);
    };
    boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
        abrir(false);
        boton.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (boton.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !boton.contains(e.target)) abrir(false);
    });
    window.matchMedia('(min-width: 1000px)').addEventListener('change', () => abrir(false));
  }

  /* ---------- Encabezado: cambia de transparente a sólido al bajar ---------- */
  function iniciarEncabezado() {
    const encabezado = document.querySelector('.encabezado');
    const actualizar = () => encabezado.classList.toggle('encabezado--solido', window.scrollY > 40);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
  }

  /* ---------- Modal de proyectos ---------- */
  let disparadorModal = null;

  function abrirModalProyecto(p, disparador) {
    disparadorModal = disparador;
    const modal = $('modal-proyecto');
    $('modal-cuerpo').replaceChildren(
      p.imagen ? crear('div', { class: 'modal__imagen' }, crear('img', { src: p.imagen, alt: '', width: 1200, height: 900 })) : null,
      crear('div', { class: 'modal__texto' },
        crear('p', { class: 'proyecto__categoria', text: `${p.categoria} · ${p.anio}` }),
        crear('h2', { id: 'modal-titulo', class: 'modal__titulo', text: p.nombre }),
        marcaDemo('Proyecto demostrativo'),
        crear('p', { class: 'modal__cliente' }, crear('strong', { text: 'Cliente: ' }), p.cliente),
        crear('p', { text: p.detalle }),
        p.resultados && p.resultados.length
          ? [crear('h3', { class: 'modal__subtitulo', text: esDemo ? 'Resultados (demostrativos)' : 'Resultados' }),
             crear('ul', { class: 'lista-check' }, ...p.resultados.map((r) => crear('li', { text: r })))]
          : null,
        crear('a', { class: 'boton boton--terracota', href: '#contacto', onclick: () => modal.close() }, 'Quiero un proyecto similar'))
    );
    modal.showModal();          // showModal: atrapa el foco y cierra con Escape
    $('modal-cerrar').focus();
  }

  function iniciarModal() {
    const modal = $('modal-proyecto');
    $('modal-cerrar').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });   // clic en el fondo
    modal.addEventListener('close', () => {
      if (disparadorModal && document.contains(disparadorModal)) disparadorModal.focus();
    });
  }

  /* ---------- Contadores animados ---------- */
  function iniciarContadores() {
    if (!D.config.contadoresAnimados || reducirMovimiento || !('IntersectionObserver' in window)) return;
    const animar = (el) => {
      const final = Number(el.dataset.valor);
      const { prefijo, sufijo } = el.dataset;
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min((ahora - inicio) / 1400, 1);
        el.textContent = `${prefijo}${Math.round(final * (1 - Math.pow(1 - t, 3))).toLocaleString('es-CO')}${sufijo}`;
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => { if (en.isIntersecting) { animar(en.target); obs.unobserve(en.target); } });
    }, { threshold: 0.4 });
    document.querySelectorAll('.indicador__numero').forEach((n) => obs.observe(n));
  }

  /* ---------- Aparición suave de bloques al desplazarse ---------- */
  function iniciarAparicion() {
    if (reducirMovimiento || !('IntersectionObserver' in window)) return;
    const elementos = document.querySelectorAll('.cabecera, .servicio, .proyecto, .persona, .testimonio, .valor, .linea-tiempo__item');
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); obs.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elementos.forEach((el) => { el.classList.add('aparecer'); obs.observe(el); });
  }

  /* ---------- Formulario de contacto ---------- */
  const REGLAS = {
    nombre: (v) => {
      if (!v) return 'Escriba su nombre completo.';
      if (v.length < 3) return 'El nombre debe tener al menos 3 letras.';
      if (!/^[\p{L}\s.'-]+$/u.test(v)) return 'El nombre solo puede tener letras, espacios, puntos o guiones.';
      return '';
    },
    correo: (v) => {
      if (!v) return 'Escriba su correo electrónico.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Revise el correo: debe tener la forma nombre@dominio.com.';
      return '';
    },
    telefono: (v) => {
      if (!v) return 'Escriba un teléfono de contacto.';
      if (!/^\+?[\d\s()-]+$/.test(v)) return 'El teléfono solo puede tener números, espacios, paréntesis, guiones y el signo +.';
      const digitos = v.replace(/\D/g, '').length;
      if (digitos < 7 || digitos > 15) return 'El teléfono debe tener entre 7 y 15 dígitos.';
      return '';
    },
    servicio: (v) => (v ? '' : 'Elija el servicio que le interesa.'),
    mensaje: (v) => {
      if (!v) return 'Escriba su mensaje.';
      if (v.length < 10) return 'Cuéntenos un poco más (mínimo 10 caracteres).';
      return '';
    },
    acepta: (_v, campo) => (campo.checked ? '' : 'Debe aceptar la política de privacidad para enviar el mensaje.')
  };

  const campoDe = (nombre) => $('formulario-contacto').elements[nombre];

  function mostrarError(nombre, mensaje) {
    texto(`e-${nombre}`, mensaje);
    const campo = campoDe(nombre);
    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
    campo.closest('.campo').classList.toggle('campo--valido', !mensaje && (campo.type === 'checkbox' ? campo.checked : Boolean(campo.value.trim())));
  }
  const limpiarError = (nombre) => mostrarError(nombre, '');

  function validarCampo(nombre) {
    const campo = campoDe(nombre);
    const valor = campo.type === 'checkbox' ? campo.checked : campo.value.trim();
    const mensaje = REGLAS[nombre](valor, campo);
    mostrarError(nombre, mensaje);
    return !mensaje;
  }

  function mensajeModo(modo) {
    switch (modo) {
      case 'whatsapp': return 'Al enviar, se abrirá WhatsApp con su mensaje ya escrito.';
      case 'endpoint':
      case 'netlify': return '';
      default: return 'Formulario de demostración: valida los datos, pero no envía la información a ninguna empresa.';
    }
  }

  async function enviarDatos(modo, datos, form) {
    if (modo === 'endpoint') {
      if (!D.config.formulario.endpoint) throw new Error('No hay endpoint configurado en data.js.');
      const r = await fetch(D.config.formulario.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos)
      });
      if (!r.ok) throw new Error(`El servicio respondió ${r.status}.`);
      return { titulo: 'Mensaje recibido', texto: 'Gracias. Recibimos su mensaje y le responderemos pronto.' };
    }
    if (modo === 'netlify') {
      const cuerpo = new URLSearchParams({ 'form-name': form.getAttribute('name'), ...datos });
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: cuerpo.toString() });
      if (!r.ok) throw new Error(`Netlify respondió ${r.status}.`);
      return { titulo: 'Mensaje recibido', texto: 'Gracias. Recibimos su mensaje y le responderemos pronto.' };
    }
    if (modo === 'whatsapp') {
      const servicio = D.servicios.find((s) => s.id === datos.servicio);
      const lineas = [
        `Hola, soy ${datos.nombre}${datos.empresa ? ` de ${datos.empresa}` : ''}.`,
        `Servicio de interés: ${servicio ? servicio.nombre : 'Otro'}`,
        `Correo: ${datos.correo} · Teléfono: ${datos.telefono}`,
        '', datos.mensaje
      ];
      window.open(enlaceWhatsApp(lineas.join('\n')), '_blank', 'noopener');
      return { titulo: 'WhatsApp abierto', texto: 'Su mensaje quedó escrito en WhatsApp. Para que llegue, pulse «Enviar» allí.' };
    }
    // Modo demostración: no se envía ni se guarda nada.
    return { titulo: 'Validación correcta', texto: 'Este es un formulario de demostración: su mensaje NO se envió ni se guardó.' };
  }

  function mostrarResultado(tipo, titulo, cuerpo) {
    const resultado = $('resultado-formulario');
    resultado.className = `resultado resultado--${tipo}`;
    resultado.replaceChildren(crear('strong', { class: 'resultado__titulo', text: titulo }), crear('span', { text: cuerpo }));
  }

  function iniciarFormulario() {
    const form = $('formulario-contacto');
    const boton = $('f-enviar');
    const resultado = $('resultado-formulario');
    const modo = (D.config.formulario && D.config.formulario.modo) || 'demo';
    let enviando = false;

    texto('aviso-modo-formulario', mensajeModo(modo));
    $('aviso-modo-formulario').hidden = !mensajeModo(modo);

    Object.keys(REGLAS).forEach((nombre) => {
      const campo = campoDe(nombre);
      campo.addEventListener('blur', () => { if (campo.value || campo.type === 'checkbox') validarCampo(nombre); });
      campo.addEventListener(campo.type === 'checkbox' || campo.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (campo.getAttribute('aria-invalid') === 'true') validarCampo(nombre);
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (enviando) return;                       // control de doble envío
      resultado.className = 'resultado';
      resultado.textContent = '';
      if (form.elements['bot-field'].value) return;   // robot: se ignora en silencio

      const invalidos = Object.keys(REGLAS).filter((n) => !validarCampo(n));
      if (invalidos.length) {
        mostrarResultado('error', 'Faltan datos',
          `Revise ${invalidos.length === 1 ? 'el campo marcado' : `los ${invalidos.length} campos marcados`} antes de enviar.`);
        campoDe(invalidos[0]).focus();
        return;
      }

      enviando = true;
      boton.disabled = true;
      boton.setAttribute('aria-busy', 'true');
      const textoOriginal = boton.textContent;
      boton.textContent = 'Enviando…';

      const datos = {
        nombre: form.elements.nombre.value.trim(),
        correo: form.elements.correo.value.trim(),
        telefono: form.elements.telefono.value.trim(),
        empresa: form.elements.empresa.value.trim(),
        servicio: form.elements.servicio.value,
        mensaje: form.elements.mensaje.value.trim(),
        acepta_politica: 'si'
      };

      try {
        const r = await enviarDatos(modo, datos, form);
        mostrarResultado('ok', r.titulo, r.texto);
        form.reset();
        Object.keys(REGLAS).forEach((n) => {
          campoDe(n).removeAttribute('aria-invalid');
          campoDe(n).closest('.campo').classList.remove('campo--valido');
        });
      } catch (err) {
        console.warn('COR-001: error al enviar el formulario.', err);
        mostrarResultado('error', 'No se pudo enviar', 'Intente de nuevo o escríbanos por correo o WhatsApp.');
      } finally {
        setTimeout(() => {
          enviando = false;
          boton.disabled = false;
          boton.removeAttribute('aria-busy');
          boton.textContent = textoOriginal;
        }, 1200);
        resultado.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     4. ARRANQUE
     ------------------------------------------------------------------ */
  renderGeneral();
  renderHero();
  renderNosotros();
  renderIndicadores();
  renderServicios();
  renderProyectos();
  renderEquipo();
  renderTestimonios();
  renderPreguntas();
  renderContacto();
  renderPie();

  iniciarMenu();
  iniciarEncabezado();
  iniciarModal();
  iniciarContadores();
  iniciarAparicion();
  iniciarFormulario();
})();
