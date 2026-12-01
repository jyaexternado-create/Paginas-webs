/* =====================================================================
   COR-001 · LÓGICA DE LA PÁGINA
   JSA Ztudio · Biblioteca de soluciones digitales
   ---------------------------------------------------------------------
   Este archivo NO se edita para personalizar un cliente.
   Lee los datos de js/data.js (SITE_DATA) y construye cada sección.
   Organización:
     1. Utilidades
     2. Render de secciones (una función por sección)
     3. Componentes interactivos (menú, filtros, modal, acordeón,
        contadores, formulario)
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

  /* ------------------------------------------------------------------
     1. UTILIDADES
     ------------------------------------------------------------------ */

  /** Atajo para buscar un elemento por id. */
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

  /** Pone texto en un elemento si existe. */
  function texto(id, valor) {
    const el = $(id);
    if (el) el.textContent = valor ?? '';
  }

  /** Iniciales de un nombre (para fotos vacías). */
  const iniciales = (nombre) =>
    nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

  /** Enlace de WhatsApp con mensaje. */
  const enlaceWhatsApp = (mensaje) =>
    `https://wa.me/${encodeURIComponent(D.whatsapp.numero)}?text=${encodeURIComponent(mensaje)}`;

  /** Etiqueta pequeña de "Demostrativo" (solo en modo demostración). */
  const marcaDemo = (textoMarca = 'Demostrativo') =>
    esDemo ? crear('span', { class: 'marca-demo', text: textoMarca }) : null;

  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     2. RENDER DE SECCIONES
     ------------------------------------------------------------------ */

  function renderGeneral() {
    document.documentElement.lang = D.config.idioma || 'es';

    // Franja y etiquetas de demostración
    $('franja-demo').hidden = !esDemo;
    document.querySelectorAll('[data-solo-demo]').forEach((el) => { el.hidden = !esDemo; });

    // Marca (logo o texto)
    const marca = $('marca');
    marca.textContent = '';
    if (D.empresa.logo) {
      marca.append(crear('img', { src: D.empresa.logo, alt: D.empresa.logoAlt || D.empresa.nombreComercial, width: 180, height: 40 }));
    } else {
      marca.textContent = D.empresa.nombreComercial;
    }
    marca.setAttribute('aria-label', `${D.empresa.nombreComercial}: ir al inicio`);
  }

  function renderHero() {
    const h = D.hero;
    texto('hero-titulo', h.titulo);
    texto('hero-descripcion', h.descripcion);
    texto('hero-propuesta', h.propuestaValor);
    texto('hero-btn-servicios', h.botonServicios);
    texto('hero-btn-contacto', h.botonContacto);

    const fig = $('hero-imagen');
    fig.textContent = '';
    if (h.imagen) {
      fig.append(crear('img', { src: h.imagen, alt: h.imagenAlt || '', width: 560, height: 400, fetchpriority: 'high' }));
    } else {
      fig.append(crear('div', { class: 'espacio-imagen', text: 'Espacio para imagen' }));
    }
  }

  function renderNosotros() {
    const n = D.nosotros;
    texto('nosotros-presentacion', n.presentacion);
    texto('nosotros-mision', n.mision);
    texto('nosotros-vision', n.vision);
    $('nosotros-historia').replaceChildren(...n.historia.map((p) => crear('p', { text: p })));
    $('nosotros-valores').replaceChildren(...n.valores.map((v) =>
      crear('li', { class: 'tarjeta' }, crear('h4', { text: v.nombre }), crear('p', { text: v.descripcion }))));
    $('nosotros-diferenciadores').replaceChildren(...n.diferenciadores.map((d) => crear('li', { text: d })));
  }

  function renderIndicadores() {
    $('lista-indicadores').replaceChildren(...D.indicadores.map((ind) => {
      const final = `${ind.prefijo || ''}${ind.valor.toLocaleString('es-CO')}${ind.sufijo || ''}`;
      // El texto final siempre está en el HTML (lectores de pantalla y buscadores);
      // la animación solo cambia lo que se ve.
      const numero = crear('span', {
        class: 'indicador__numero', 'data-valor': ind.valor,
        'data-prefijo': ind.prefijo || '', 'data-sufijo': ind.sufijo || '', 'aria-hidden': 'true'
      }, final);
      return crear('li', { class: 'tarjeta indicador' },
        numero,
        crear('span', { class: 'sr', text: final }),
        crear('span', { class: 'indicador__etiqueta', text: ind.etiqueta }),
        marcaDemo());
    }));
  }

  function renderServicios() {
    const select = $('f-servicio');
    // Conserva la opción vacía y agrega una por servicio
    select.replaceChildren(select.options[0], ...D.servicios.map((s) => crear('option', { value: s.id, text: s.nombre })));
    select.append(crear('option', { value: 'otro', text: 'Otro / no estoy seguro' }));

    $('lista-servicios').replaceChildren(...D.servicios.map((s) =>
      crear('li', { class: 'tarjeta servicio', id: `servicio-${s.id}` },
        crear('h3', { text: s.nombre }),
        crear('p', { text: s.descripcion }),
        crear('p', {}, crear('strong', { text: 'Beneficio: ' }), s.beneficio),
        crear('p', { class: 'nota', text: s.complemento }),
        crear('a', {
          class: 'boton boton--secundario', href: '#contacto', 'data-servicio': s.id,
          'aria-label': `Consultar sobre ${s.nombre}`,
          onclick: () => preseleccionarServicio(s.id)
        }, 'Consultar'))));
  }

  /** Lleva al formulario con el servicio ya elegido. */
  function preseleccionarServicio(id) {
    const select = $('f-servicio');
    select.value = id;
    limpiarError('servicio');
    // Después del salto del ancla, pone el foco en el primer campo vacío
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
      crear('li', { class: 'tarjeta proyecto', 'data-categoria': p.categoria },
        p.imagen
          ? crear('img', { src: p.imagen, alt: p.imagenAlt || '', loading: 'lazy', width: 400, height: 240 })
          : null,
        crear('p', { class: 'proyecto__categoria', text: p.categoria }),
        crear('h3', { text: p.nombre }),
        crear('p', { text: p.descripcion }),
        marcaDemo('Proyecto demostrativo'),
        crear('button', {
          type: 'button', class: 'boton boton--secundario',
          'aria-haspopup': 'dialog', 'aria-label': `Ver detalles de ${p.nombre}`,
          onclick: (e) => abrirModalProyecto(p, e.currentTarget)
        }, 'Ver detalles'))));

    aplicarFiltro(filtroActual);
  }

  /** Muestra solo los proyectos de la categoría elegida. */
  function aplicarFiltro(categoria) {
    filtroActual = categoria;
    let visibles = 0;
    document.querySelectorAll('#lista-proyectos > li').forEach((li) => {
      const mostrar = categoria === 'Todos' || li.dataset.categoria === categoria;
      li.hidden = !mostrar;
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
      crear('li', { class: 'tarjeta persona' },
        m.foto
          ? crear('img', { class: 'persona__foto', src: m.foto, alt: `Fotografía de ${m.nombre}`, loading: 'lazy', width: 120, height: 120 })
          : crear('div', { class: 'persona__foto persona__foto--vacia', 'aria-hidden': 'true', text: iniciales(m.nombre) }),
        crear('h3', { text: m.nombre }),
        crear('p', { class: 'persona__cargo', text: m.cargo }),
        crear('p', {}, crear('strong', { text: 'Especialidad: ' }), m.especialidad),
        crear('p', { text: m.descripcion }))));
  }

  function renderTestimonios() {
    $('lista-testimonios').replaceChildren(...D.testimonios.map((t) =>
      crear('li', { class: 'tarjeta' },
        crear('figure', {},
          crear('blockquote', {}, crear('p', { text: `«${t.comentario}»` })),
          crear('figcaption', {},
            crear('strong', { text: t.nombre }), ` · ${t.empresa}`,
            crear('br'), crear('span', { class: 'nota', text: `Servicio: ${t.servicio}` }))),
        marcaDemo('Testimonio de demostración'))));
  }

  /* ---------- Acordeón de preguntas frecuentes ---------- */
  function renderPreguntas() {
    const cont = $('acordeon-faq');
    cont.replaceChildren(...D.preguntasFrecuentes.map((faq, i) => {
      const idBoton = `faq-boton-${i}`;
      const idPanel = `faq-panel-${i}`;
      return crear('div', { class: 'acordeon__item' },
        crear('h3', { class: 'acordeon__titulo' },
          crear('button', {
            type: 'button', class: 'acordeon__boton', id: idBoton,
            'aria-expanded': 'false', 'aria-controls': idPanel,
            onclick: () => alternarPregunta(i)
          }, crear('span', { text: faq.pregunta }), crear('span', { class: 'acordeon__icono', 'aria-hidden': 'true', text: '+' }))),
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
    boton.querySelector('.acordeon__icono').textContent = abierta ? '−' : '+';
    $(boton.getAttribute('aria-controls')).hidden = !abierta;
  }

  /* ---------- Contacto, redes y pie ---------- */
  function listaRedes(idLista) {
    const redes = D.redes.filter((r) => r.url);
    $(idLista).replaceChildren(...redes.map((r) =>
      crear('li', {}, crear('a', {
        href: r.url, target: '_blank', rel: 'noopener',
        'aria-label': `${r.nombre} de ${D.empresa.nombreComercial}${esDemo ? ' (enlace de demostración)' : ''} (abre en otra pestaña)`
      }, r.nombre, esDemo ? ' (demo)' : ''))));
  }

  function renderContacto() {
    const c = D.contacto;
    const dl = $('datos-contacto');
    const fila = (titulo, ...contenido) => [crear('dt', { text: titulo }), crear('dd', {}, ...contenido)];
    dl.replaceChildren(
      ...fila('Correo', crear('a', { href: `mailto:${c.correo}`, text: c.correo })),
      ...fila('Teléfono', crear('a', { href: `tel:${c.telefonoEnlace}`, text: c.telefono })),
      ...fila('Dirección', `${c.direccion}, ${c.ciudad}`, ' ',
        c.mapaUrl ? crear('a', { href: c.mapaUrl, target: '_blank', rel: 'noopener', text: 'Ver en el mapa (abre en otra pestaña)' }) : null)
    );
    $('horarios').replaceChildren(...c.horarios.map((h) => crear('li', { text: h })));
    listaRedes('redes-contacto');

    // WhatsApp: botón en contacto y botón flotante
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
    const anio = new Date().getFullYear();
    texto('pie-copy', `© ${anio} ${e.nombreLegal}${e.nit ? ` · NIT ${e.nit}` : ''}. Todos los derechos reservados.${esDemo ? ' Sitio demostrativo: empresa ficticia.' : ''}`);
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
    };
    boton.addEventListener('click', () => abrir(boton.getAttribute('aria-expanded') !== 'true'));
    // Cerrar al elegir una sección
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
    // Cerrar con Escape y devolver el foco al botón
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
        abrir(false);
        boton.focus();
      }
    });
    // Cerrar al hacer clic fuera del menú
    document.addEventListener('click', (e) => {
      if (boton.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !boton.contains(e.target)) abrir(false);
    });
    // Si se agranda la pantalla, se reinicia el estado
    window.matchMedia('(min-width: 900px)').addEventListener('change', () => abrir(false));
  }

  /* ---------- Modal de proyectos ---------- */
  let disparadorModal = null;

  function abrirModalProyecto(p, disparador) {
    disparadorModal = disparador;
    const modal = $('modal-proyecto');
    $('modal-cuerpo').replaceChildren(
      crear('p', { class: 'proyecto__categoria', text: `${p.categoria} · ${p.anio}` }),
      crear('h2', { id: 'modal-titulo', text: p.nombre }),
      marcaDemo('Proyecto demostrativo'),
      p.imagen ? crear('img', { src: p.imagen, alt: p.imagenAlt || '', width: 640, height: 360 }) : null,
      crear('p', {}, crear('strong', { text: 'Cliente: ' }), p.cliente),
      crear('p', { text: p.detalle }),
      p.resultados && p.resultados.length
        ? [crear('h3', { text: 'Resultados' }), crear('ul', {}, ...p.resultados.map((r) => crear('li', { text: r })))]
        : null,
      crear('p', {}, crear('a', {
        class: 'boton boton--primario', href: '#contacto',
        onclick: () => modal.close()
      }, 'Quiero un proyecto similar'))
    );
    modal.showModal();          // showModal: atrapa el foco y cierra con Escape
    $('modal-cerrar').focus();
  }

  function iniciarModal() {
    const modal = $('modal-proyecto');
    $('modal-cerrar').addEventListener('click', () => modal.close());
    // Clic fuera del contenido: el clic cae sobre el propio <dialog> (fondo)
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    // Devolver el foco al botón que abrió la ventana
    modal.addEventListener('close', () => {
      if (disparadorModal && document.contains(disparadorModal)) disparadorModal.focus();
    });
  }

  /* ---------- Contadores animados ---------- */
  function iniciarContadores() {
    const numeros = document.querySelectorAll('.indicador__numero');
    if (!D.config.contadoresAnimados || reducirMovimiento || !('IntersectionObserver' in window)) return;

    const animar = (el) => {
      const final = Number(el.dataset.valor);
      const { prefijo, sufijo } = el.dataset;
      const duracion = 1200;
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min((ahora - inicio) / duracion, 1);
        const valor = Math.round(final * (1 - Math.pow(1 - t, 3)));   // desaceleración suave
        el.textContent = `${prefijo}${valor.toLocaleString('es-CO')}${sufijo}`;
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };

    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { animar(en.target); obs.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    numeros.forEach((n) => obs.observe(n));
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
    const campo = campoDe(nombre);
    texto(`e-${nombre}`, mensaje);
    campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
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
      return 'Gracias. Recibimos su mensaje y le responderemos pronto.';
    }
    if (modo === 'netlify') {
      const cuerpo = new URLSearchParams({ 'form-name': form.getAttribute('name'), ...datos });
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: cuerpo.toString() });
      if (!r.ok) throw new Error(`Netlify respondió ${r.status}.`);
      return 'Gracias. Recibimos su mensaje y le responderemos pronto.';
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
      return 'Abrimos WhatsApp con su mensaje. Para que llegue, pulse «Enviar» en WhatsApp.';
    }
    // Modo demostración: no se envía ni se guarda nada.
    return 'Validación correcta. Este es un formulario de demostración: su mensaje NO se envió ni se guardó.';
  }

  function iniciarFormulario() {
    const form = $('formulario-contacto');
    const boton = $('f-enviar');
    const resultado = $('resultado-formulario');
    const modo = (D.config.formulario && D.config.formulario.modo) || 'demo';
    let enviando = false;

    texto('aviso-modo-formulario', mensajeModo(modo));
    $('aviso-modo-formulario').hidden = !mensajeModo(modo);

    // Validación al salir de cada campo y limpieza del error al corregir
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

      resultado.textContent = '';
      resultado.className = 'resultado';

      // Robot: si llenó el campo trampa, se ignora en silencio
      if (form.elements['bot-field'].value) return;

      const invalidos = Object.keys(REGLAS).filter((n) => !validarCampo(n));
      if (invalidos.length) {
        resultado.textContent = `Revise ${invalidos.length === 1 ? 'el campo marcado' : `los ${invalidos.length} campos marcados`} antes de enviar.`;
        resultado.classList.add('resultado--error');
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
        const mensaje = await enviarDatos(modo, datos, form);
        resultado.textContent = mensaje;
        resultado.classList.add('resultado--ok');
        form.reset();
        Object.keys(REGLAS).forEach((n) => campoDe(n).removeAttribute('aria-invalid'));
      } catch (err) {
        console.warn('COR-001: error al enviar el formulario.', err);
        resultado.textContent = 'No fue posible enviar el mensaje. Intente de nuevo o escríbanos por correo o WhatsApp.';
        resultado.classList.add('resultado--error');
      } finally {
        // Pequeña espera para evitar dobles clics rápidos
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
  function iniciar() {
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
    iniciarModal();
    iniciarContadores();
    iniciarFormulario();
  }

  iniciar();
})();
