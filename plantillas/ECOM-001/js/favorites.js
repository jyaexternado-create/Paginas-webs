/* =====================================================================
   ECOM-001 · FAVORITOS
   Lista de ids guardada en localStorage. Panel con estado vacío y lleno.
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const C = TIENDA.config;
  const cargar = () => [...new Set(B.leerLista(C.claveFavoritos))].filter((id) => B.producto(id));
  let ids = [];

  const persistir = () => { B.guardar(C.claveFavoritos, ids); B.emitir('favoritos', ids); };
  window.addEventListener('storage', (e) => { if (e.key === C.claveFavoritos) { ids = cargar(); B.emitir('favoritos', ids); } });

  B.favoritos = {
    ids: () => ids.slice(),
    tiene: (id) => ids.includes(id),
    alternar(id) {
      const p = B.producto(id);
      if (ids.includes(id)) { ids = ids.filter((x) => x !== id); B.aviso(`${p.nombre} salió de tus favoritos.`, 'info'); }
      else { ids.push(id); B.aviso(`${p.nombre} se guardó en tus favoritos.`); }
      persistir();
    }
  };

  /** Botón de corazón reutilizable (tarjetas y detalle). */
  B.botonFavorito = (p, clase = 'btn-fav') => {
    const b = B.el('button', { type: 'button', class: clase, 'data-fav': p.id, html: B.icono('corazon'), onclick: (e) => { e.stopPropagation(); B.favoritos.alternar(p.id); } });
    actualizarBoton(b);
    return b;
  };
  function actualizarBoton(b) {
    const p = B.producto(b.dataset.fav);
    const activo = ids.includes(p.id);
    b.setAttribute('aria-pressed', String(activo));
    b.setAttribute('aria-label', activo ? `Quitar ${p.nombre} de favoritos` : `Guardar ${p.nombre} en favoritos`);
  }

  function render() {
    const conFoco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#favoritos-lista');
    document.querySelectorAll('[data-fav]').forEach(actualizarBoton);
    document.querySelectorAll('[data-contador-fav]').forEach((c) => { c.textContent = ids.length; c.hidden = ids.length === 0; });
    const lista = document.getElementById('favoritos-lista');
    if (!lista) return;
    document.getElementById('favoritos-vacio').hidden = ids.length > 0;
    lista.replaceChildren(...ids.map((id) => {
      const p = B.producto(id);
      return B.el('li', { class: 'linea linea--fav' },
        B.el('div', { class: 'linea__img', html: B.ilustracion(p) }),
        B.el('div', { class: 'linea__info' },
          B.el('p', { class: 'linea__nombre', text: p.nombre }),
          B.el('p', { class: 'linea__precio', text: B.cop(p.precio) }),
          B.el('div', { class: 'linea__acciones' },
            B.el('button', { type: 'button', class: 'boton boton--pequeno', onclick: () => { document.getElementById('panel-favoritos').close(); B.abrirDetalle(id); } }, 'Ver y comprar'),
            B.el('button', { type: 'button', class: 'enlace-accion', 'aria-label': `Quitar ${p.nombre} de favoritos`, onclick: () => B.favoritos.alternar(id) }, 'Quitar'))));
    }));
    // Si se quitó un favorito con el teclado, el foco pasa al siguiente o al título.
    if (conFoco) (lista.querySelector('.enlace-accion') || document.getElementById('favoritos-titulo')).focus();
  }

  document.addEventListener('DOMContentLoaded', () => B.fuente.listo.then(() => {
    ids = cargar();
    const panel = document.getElementById('panel-favoritos');
    document.getElementById('btn-favoritos').addEventListener('click', () => B.abrirPanel(panel));
    document.getElementById('favoritos-vacio-ir').addEventListener('click', () => panel.close());
    B.escuchar('favoritos', render);
    render();
  }));
})();
