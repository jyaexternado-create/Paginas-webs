/* =====================================================================
   ECOM-001 · FUENTE DE DATOS (tienda y panel del vendedor)
   Decide de dónde salen productos, ajustes y pedidos:

   · MODO DEMOSTRACIÓN (config.supabase vacío): los cambios del panel y
     los pedidos se guardan SOLO en este navegador (localStorage). Sirve
     para enseñar la tienda; nadie más ve esos pedidos.
   · MODO CONECTADO (config.supabase con url y anonKey): productos,
     ajustes y pedidos viven en Supabase. Ver GUIA-SUPABASE.md.

   Ninguno de los dos modos cobra dinero.
   No hace falta editar este archivo.
   ===================================================================== */
window.Brava = window.Brava || {};

(() => {
  'use strict';
  const B = window.Brava;
  const T = TIENDA;
  const SB = T.config.supabase || {};
  const real = !!(SB.url && SB.anonKey);
  const CLAVE_DEMO = 'brava-demo-tienda';
  const CLAVE_PEDIDOS = 'brava-demo-pedidos';
  const CLAVE_SESION = 'brava-demo-sesion';
  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const ESTADOS = [
    { id: 'nuevo', nombre: 'Nuevo' },
    { id: 'en_preparacion', nombre: 'En preparación' },
    { id: 'enviado', nombre: 'Enviado / listo para recoger' },
    { id: 'entregado', nombre: 'Entregado' },
    { id: 'cancelado', nombre: 'Cancelado' }
  ];

  /* ---------- Almacenamiento local seguro ---------- */
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
  const guardar = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); }
    catch (e) { throw new Error('El navegador no dejó guardar (almacenamiento lleno o bloqueado). Si subiste fotos, usa imágenes más livianas.'); }
  };
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const esObjeto = (o) => o && typeof o === 'object' && !Array.isArray(o);

  /* ---------- Ajustes editables desde el panel ----------
     Solo estos campos de data.js se pueden cambiar desde el panel. */
  const CAMPOS_MARCA = ['nombre', 'nombreCorto', 'eslogan', 'logo', 'legal', 'franja', 'hero', 'contacto'];
  const CAMPOS_CONFIG = ['envioGratisDesde', 'diasCambio', 'metodosEntrega', 'metodosPago'];

  function ajustesActuales() {
    const a = { marca: {}, config: {} };
    CAMPOS_MARCA.forEach((k) => { a.marca[k] = copia(T.marca[k]); });
    CAMPOS_CONFIG.forEach((k) => { a.config[k] = copia(T.config[k]); });
    return a;
  }

  /** Mezcla "origen" dentro de "destino" sin reemplazar el objeto (otros módulos lo usan). */
  function mezclar(destino, origen) {
    Object.keys(origen || {}).forEach((k) => {
      const v = origen[k];
      if (Array.isArray(v) && Array.isArray(destino[k]) && v.every(esObjeto) && destino[k].every((x) => esObjeto(x) && x.id)) {
        v.forEach((nuevo) => {   // listas con id (métodos de envío y pago): se mezclan por id
          const actual = destino[k].find((x) => x.id === nuevo.id);
          if (actual) mezclar(actual, nuevo);
        });
      } else if (esObjeto(v) && esObjeto(destino[k])) mezclar(destino[k], v);
      else if (v !== undefined) destino[k] = copia(v);
    });
  }

  function aplicarAjustes(a) {
    if (!esObjeto(a)) return;
    const marca = {}; const config = {};
    CAMPOS_MARCA.forEach((k) => { if (a.marca && a.marca[k] !== undefined) marca[k] = a.marca[k]; });
    CAMPOS_CONFIG.forEach((k) => { if (a.config && a.config[k] !== undefined) config[k] = a.config[k]; });
    mezclar(T.marca, marca);
    mezclar(T.config, config);
  }

  function aplicarProductos(lista) {
    if (!Array.isArray(lista)) return;
    // Con unidades definidas, la disponibilidad se calcula sola.
    lista.forEach((p) => {
      if (p.existencias === 0) p.disponibilidad = 'agotado';
      else if (p.existencias != null && p.existencias <= 3 && p.disponibilidad === 'disponible') p.disponibilidad = 'pocas';
    });
    T.productos.splice(0, T.productos.length, ...lista);
  }

  /* ---------- Producto: validación común ---------- */
  function validarProducto(p) {
    const err = [];
    if (!/^[A-Za-z0-9-]{2,20}$/.test(p.id || '')) err.push('La referencia solo admite letras, números y guiones (2 a 20).');
    if (!p.nombre || p.nombre.trim().length < 2) err.push('Escribe el nombre.');
    if (!(Number.isInteger(p.precio) && p.precio > 0)) err.push('El precio debe ser un número entero mayor que 0.');
    if (p.precioAnterior != null && !(Number.isInteger(p.precioAnterior) && p.precioAnterior > p.precio)) err.push('El precio anterior debe ser mayor que el precio actual (o quedar vacío).');
    if (!p.tallas || !p.tallas.length) err.push('Elige al menos una talla.');
    if (!p.colores || !p.colores.length) err.push('Elige al menos un color.');
    if (p.existencias != null && !(Number.isInteger(p.existencias) && p.existencias >= 0)) err.push('Las unidades deben ser un número entero (o quedar vacías).');
    return err;
  }

  /* =====================================================================
     MODO DEMOSTRACIÓN
     ===================================================================== */
  function crearDemo() {
    const base = { ajustes: ajustesActuales(), productos: copia(T.productos) };   // valores de data.js
    const almacen = () => { const v = leer(CLAVE_DEMO, {}); return esObjeto(v) ? v : {}; };
    const productosDemo = () => { const v = almacen().productos; return Array.isArray(v) && v.length ? v : copia(base.productos); };
    const pedidosDemo = () => { const v = leer(CLAVE_PEDIDOS, []); return Array.isArray(v) ? v : []; };
    const exigirSesion = () => { if (!sessionStorage.getItem(CLAVE_SESION)) throw new Error('La sesión terminó. Vuelve a entrar.'); };

    // Lo editado en el panel se aplica a la tienda de este navegador.
    const guardado = almacen();
    if (guardado.ajustes) aplicarAjustes(guardado.ajustes);
    if (Array.isArray(guardado.productos)) aplicarProductos(guardado.productos.filter((p) => p.visible !== false));

    return {
      modo: 'demo',
      listo: Promise.resolve(),
      async crearPedido(pedido) {
        const lista = pedidosDemo();
        const id = lista.reduce((m, p) => Math.max(m, p.id), 1000) + 1;
        const nuevo = { ...copia(pedido), id, creado_en: new Date().toISOString(), estado: 'nuevo', pagado: false, nota_interna: '' };
        lista.unshift(nuevo);
        guardar(CLAVE_PEDIDOS, lista.slice(0, 200));
        // Descuenta unidades si el producto las tiene definidas.
        const datos = almacen();
        if (Array.isArray(datos.productos)) {
          pedido.items.forEach((i) => {
            const p = datos.productos.find((x) => x.id === i.id);
            if (p && p.existencias != null) p.existencias = Math.max(0, p.existencias - i.cantidad);
          });
          guardar(CLAVE_DEMO, datos);
        }
        return { id, total: pedido.total };
      },
      async entrar(correo, clave) {
        const d = T.config.panelDemo;
        if (correo.trim().toLowerCase() !== d.correo || clave !== d.clave) throw new Error('Correo o contraseña incorrectos.');
        sessionStorage.setItem(CLAVE_SESION, correo.trim().toLowerCase());
      },
      async salir() { sessionStorage.removeItem(CLAVE_SESION); },
      async sesion() { const c = sessionStorage.getItem(CLAVE_SESION); return c ? { correo: c } : null; },
      async pedidos() { exigirSesion(); return pedidosDemo(); },
      async actualizarPedido(id, cambios) {
        exigirSesion();
        const lista = pedidosDemo();
        const p = lista.find((x) => x.id === id);
        if (!p) throw new Error('No se encontró el pedido.');
        Object.assign(p, cambios);
        guardar(CLAVE_PEDIDOS, lista);
      },
      async borrarPedidos() { exigirSesion(); guardar(CLAVE_PEDIDOS, []); },
      async productosTodos() { exigirSesion(); return productosDemo(); },
      async guardarProducto(p, idAnterior) {
        exigirSesion();
        const errores = validarProducto(p);
        if (errores.length) throw new Error(errores.join(' '));
        const datos = almacen();
        const lista = productosDemo();
        if ((!idAnterior || idAnterior !== p.id) && lista.some((x) => x.id === p.id)) throw new Error(`Ya existe un producto con la referencia ${p.id}.`);
        const i = lista.findIndex((x) => x.id === (idAnterior || p.id));
        if (i >= 0) lista[i] = p; else lista.push(p);
        datos.productos = lista;
        guardar(CLAVE_DEMO, datos);
      },
      async eliminarProducto(id) {
        exigirSesion();
        const datos = almacen();
        datos.productos = productosDemo().filter((x) => x.id !== id);
        guardar(CLAVE_DEMO, datos);
      },
      async guardarAjustes(a) {
        exigirSesion();
        const datos = almacen();
        datos.ajustes = a;
        guardar(CLAVE_DEMO, datos);
      },
      async restaurar() { exigirSesion(); try { localStorage.removeItem(CLAVE_DEMO); } catch (e) { /* nada */ } },
      async subirImagen(archivo) { return reducirImagen(archivo); },
      ajustesOriginales: () => copia(base.ajustes)
    };
  }

  /** Reduce una foto a 900 px y la convierte en texto (data URL) para guardarla en el navegador. */
  function reducirImagen(archivo) {
    return new Promise((ok, falla) => {
      if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) return falla(new Error('Usa una foto JPG, PNG o WebP.'));
      const img = new Image();
      const url = URL.createObjectURL(archivo);
      img.onload = () => {
        const escala = Math.min(1, 900 / Math.max(img.width, img.height));
        const lienzo = document.createElement('canvas');
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext('2d').drawImage(img, 0, 0, lienzo.width, lienzo.height);
        URL.revokeObjectURL(url);
        ok(lienzo.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => { URL.revokeObjectURL(url); falla(new Error('No se pudo leer la imagen.')); };
      img.src = url;
    });
  }

  /* =====================================================================
     MODO CONECTADO (Supabase)
     ===================================================================== */
  function cargarScript(src) {
    return new Promise((ok, falla) => {
      if (window.supabase) return ok();
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => falla(new Error('No se pudo cargar la librería de Supabase.'));
      document.head.append(s);
    });
  }

  function traducir(m) {
    if (/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
    if (/Email not confirmed/i.test(m)) return 'El correo aún no está confirmado en Supabase.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'No hay conexión con la base de datos. Revisa tu internet.';
    if (/JWT|not authorized|permission denied|row-level/i.test(m)) return 'No tienes permiso para esta acción. Vuelve a entrar.';
    return m;
  }

  function crearReal() {
    let cliente = null;
    const sb = async () => {
      if (!cliente) { await cargarScript(SUPABASE_JS); cliente = window.supabase.createClient(SB.url, SB.anonKey); }
      return cliente;
    };
    const revisar = ({ data, error }) => { if (error) throw new Error(traducir(error.message)); return data; };
    const desdeBD = (fila) => ({ ...fila.datos, id: fila.id, visible: fila.visible, existencias: fila.existencias });
    const haciaBD = (p) => {
      const { id, visible, existencias, ...datos } = p;
      return { id, datos, visible: visible !== false, existencias: existencias == null ? null : existencias };
    };

    const api = {
      modo: 'real',
      error: null,
      async crearPedido(pedido) {
        const c = await sb();
        return revisar(await c.rpc('crear_pedido', {
          p_cliente: pedido.cliente, p_entrega: pedido.entrega, p_pago: pedido.pago.id,
          p_items: pedido.items.map((i) => ({ id: i.id, color: i.color, talla: i.talla, cantidad: i.cantidad }))
        }));
      },
      async entrar(correo, clave) {
        const c = await sb();
        revisar(await c.auth.signInWithPassword({ email: correo.trim(), password: clave }));
        const ok = revisar(await c.rpc('es_vendedor'));
        if (!ok) { await c.auth.signOut(); throw new Error('Este correo no está autorizado como vendedor (revisa la tabla vendedores en Supabase).'); }
      },
      async salir() { const c = await sb(); await c.auth.signOut(); },
      async sesion() {
        const c = await sb();
        const { data } = await c.auth.getSession();
        return data.session ? { correo: data.session.user.email } : null;
      },
      async pedidos() {
        const c = await sb();
        return revisar(await c.from('pedidos').select('*').order('id', { ascending: false }).limit(500));
      },
      async actualizarPedido(id, cambios) { const c = await sb(); revisar(await c.from('pedidos').update(cambios).eq('id', id)); },
      async productosTodos() {
        const c = await sb();
        return revisar(await c.from('productos').select('*').order('id')).map(desdeBD);
      },
      async guardarProducto(p, idAnterior) {
        const errores = validarProducto(p);
        if (errores.length) throw new Error(errores.join(' '));
        const c = await sb();
        if (idAnterior && idAnterior !== p.id) {
          revisar(await c.from('productos').insert(haciaBD(p)));
          revisar(await c.from('productos').delete().eq('id', idAnterior));
        } else revisar(await c.from('productos').upsert(haciaBD(p)));
      },
      async eliminarProducto(id) { const c = await sb(); revisar(await c.from('productos').delete().eq('id', id)); },
      async guardarAjustes(a) { const c = await sb(); revisar(await c.from('ajustes').upsert({ id: 1, datos: a })); },
      async subirImagen(archivo) {
        if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) throw new Error('Usa una foto JPG, PNG o WebP.');
        if (archivo.size > 3 * 1024 * 1024) throw new Error('La foto pesa más de 3 MB. Redúcela antes de subirla.');
        const c = await sb();
        const ext = archivo.type.split('/')[1].replace('jpeg', 'jpg');
        const ruta = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        revisar(await c.storage.from('productos').upload(ruta, archivo, { cacheControl: '3600' }));
        return c.storage.from('productos').getPublicUrl(ruta).data.publicUrl;
      },
      ajustesOriginales: () => null
    };

    // La tienda carga ajustes y productos visibles; si falla, sigue con data.js.
    api.listo = (async () => {
      try {
        const c = await sb();
        const [ajustes, productos] = await Promise.all([
          c.from('ajustes').select('datos').eq('id', 1).maybeSingle(),
          c.from('productos').select('*').eq('visible', true)
        ]);
        if (ajustes.data && ajustes.data.datos) aplicarAjustes(ajustes.data.datos);
        aplicarProductos(revisar(productos).map(desdeBD));
      } catch (e) {
        api.error = traducir(e.message);
        console.warn('BRAVA: no se pudo leer Supabase; se usan los datos de data.js.', e);
      }
    })();
    return api;
  }

  B.fuente = real ? crearReal() : crearDemo();
  B.fuente.ESTADOS = ESTADOS;
  B.fuente.ajustesActuales = ajustesActuales;
  B.fuente.aplicarAjustes = aplicarAjustes;
  B.fuente.validarProducto = validarProducto;
})();
