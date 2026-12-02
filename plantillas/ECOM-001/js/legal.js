/* =====================================================================
   ECOM-001 · PÁGINAS LEGALES Y 404
   Rellena los [data-dato] con la información de data.js para que
   nombre, correo, envíos y plazos se cambien en un solo lugar.
   ===================================================================== */
(() => {
  'use strict';
  // Espera los datos editados en el panel (este navegador o Supabase).
  const listo = window.Brava && window.Brava.fuente ? window.Brava.fuente.listo : Promise.resolve();
  listo.then(rellenar);
  function rellenar() {
  const C = TIENDA.config;
  const M = TIENDA.marca;
  const cop = (v) => new Intl.NumberFormat(C.locale, { style: 'currency', currency: C.moneda, maximumFractionDigits: 0 }).format(v).replace(/\s/g, '');
  const metodo = (id) => C.metodosEntrega.find((m) => m.id === id) || { costo: 0, detalle: '' };
  const datos = {
    marca: M.nombre,
    razonSocial: M.legal.razonSocial,
    nit: M.legal.nit,
    ciudad: M.legal.ciudad,
    correo: M.contacto.correo,
    whatsapp: M.contacto.whatsapp,
    direccion: M.contacto.direccion,
    envioEstandar: cop(metodo('estandar').costo),
    envioExpress: cop(metodo('express').costo),
    envioGratis: cop(C.envioGratisDesde),
    diasCambio: C.diasCambio
  };
  document.querySelectorAll('[data-dato]').forEach((n) => {
    if (datos[n.dataset.dato] != null) n.textContent = datos[n.dataset.dato];
  });
  document.querySelectorAll('a[data-dato="correo"]').forEach((a) => { a.href = `mailto:${datos.correo}`; });
  }
})();
