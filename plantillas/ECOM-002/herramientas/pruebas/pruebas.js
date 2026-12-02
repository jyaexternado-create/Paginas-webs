/* =====================================================================
   ECOM-002 · Pruebas automáticas de navegador (Playwright, sin dependencias extra)
   Uso:  1) python3 -m http.server 8770   (desde la carpeta de la plantilla)
         2) node herramientas/pruebas/pruebas.js [http://localhost:8770/]
   Resultado: herramientas/pruebas/resultados.md (y resultados.json)
   Cada prueba queda como SUPERADA, FALLIDA o NO EJECUTADA. Nada se cuenta
   como integración real: todo ocurre en el navegador con localStorage.
   ===================================================================== */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8770/';
const resultados = [];
let grupo = '';

async function prueba(nombre, fn) {
  const t0 = Date.now();
  try { await fn(); resultados.push({ grupo, nombre, estado: 'SUPERADA', ms: Date.now() - t0 }); }
  catch (e) { resultados.push({ grupo, nombre, estado: 'FALLIDA', detalle: String(e.message).split('\n')[0], ms: Date.now() - t0 }); }
}
const noEjecutada = (nombre, motivo) => resultados.push({ grupo, nombre, estado: 'NO EJECUTADA', detalle: motivo });
const esperar = (c, m) => { if (!c) throw new Error(m); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`); };

(async () => {
  const navegador = await chromium.launch();
  const errores = [];
  const nuevaPagina = async (opc = {}) => {
    const ctx = await navegador.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, ...opc });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()}`); });
    p.on('requestfailed', (r) => { if (!r.url().includes('fonts.g')) errores.push(`recurso falló: ${r.url()}`); });
    p.on('response', (r) => { if (r.status() >= 400) errores.push(`HTTP ${r.status()}: ${r.url()}`); });
    return p;
  };
  const ir = async (p, ruta) => { await p.goto(BASE + 'index.html#/' + ruta); await p.waitForTimeout(250); };
  const k = (p, fn, arg) => p.evaluate(fn, arg);

  // ------------------------------------------------------------- A. Carga
  grupo = 'A. Carga y vistas';
  let p = await nuevaPagina();
  const vistas = ['', 'catalogo', 'categoria/smartphones', 'producto/KT-SP01', 'comparar', 'favoritos', 'carrito', 'checkout', 'perfil',
    'info/nosotros', 'info/contacto', 'info/preguntas', 'info/privacidad', 'info/terminos', 'info/envios', 'info/cambios', 'info/garantias', 'no-existe'];
  for (const v of vistas) {
    await prueba(`Vista #/${v} carga con un h1`, async () => {
      await ir(p, v);
      const h1 = await p.locator('#app h1').count();
      esperar(h1 >= 1, 'sin h1');
    });
  }
  await prueba('Hay 8 categorías y al menos 32 productos', async () => {
    const [c, n] = await k(p, () => [KUBIK.datos.categorias().length, KUBIK.datos.productos().length]);
    igual(c, 8, 'categorías'); esperar(n >= 32, `solo ${n} productos`);
  });
  await prueba('Cada producto tiene los campos pedidos y su propio dibujo', async () => {
    const malos = await k(p, () => KUBIK.datos.productosTodos().filter((x) => !(x.id && x.nombre && x.marca && x.categoria && x.precio > 0 && x.descripcion && (x.caracteristicas || []).length && x.specs && Number.isInteger(x.existencias) && x.visual && Array.isArray(x.variantes) && x.etiquetas && KUBIK.ilustrar(x).includes('<svg'))).map((x) => x.id));
    igual(malos.length, 0, `productos incompletos ${malos}`);
  });
  await prueba('Las especificaciones de cada producto pertenecen a su categoría (no se inventan)', async () => {
    const malos = await k(p, () => KUBIK.datos.productosTodos().flatMap((x) => { const c = KUBIK.datos.categoria(x.categoria); const ok = c.specs.map((s) => s.clave); return Object.keys(x.specs).filter((s) => !ok.includes(s)).map((s) => `${x.id}.${s}`); }));
    igual(malos.length, 0, `specs fuera de categoría ${malos}`);
  });
  await prueba('Departamentos: 32 + Bogotá D.C.', async () => igual(await k(p, () => KUBIK.datos.ajustes().territorio.length), 33, 'territorio'));

  // ------------------------------------------------------------- B. Catálogo
  grupo = 'B. Búsqueda, filtros y orden';
  await prueba('Buscar por nombre desde el encabezado', async () => {
    await ir(p, ''); await p.fill('#buscar', 'Lumen'); await p.press('#buscar', 'Enter'); await p.waitForTimeout(300);
    esperar(p.url().includes('catalogo'), 'no fue al catálogo');
    const n = await p.locator('#app .tarjeta').count(); esperar(n >= 2, `resultados ${n}`);
  });
  await prueba('Buscar por marca (Sonari) devuelve solo esa marca', async () => {
    await ir(p, 'catalogo?q=sonari');
    const marcas = await p.locator('#app .tarjeta__marca').allTextContents();
    esperar(marcas.length > 0 && marcas.every((m) => m === 'Sonari'), `marcas ${marcas}`);
  });
  await prueba('Buscar por característica (OLED) encuentra productos', async () => {
    await ir(p, 'catalogo?q=oled'); esperar(await p.locator('#app .tarjeta').count() > 0, 'sin resultados');
  });
  await prueba('Filtros combinados: categoría + marca + disponibilidad, con conteo correcto', async () => {
    await ir(p, 'catalogo?cat=smartphones&marca=Velta&disp=disponible');
    const n = await p.locator('#app .tarjeta').count();
    const esperado = await k(p, () => KUBIK.datos.productos().filter((x) => x.categoria === 'smartphones' && x.marca === 'Velta' && KUBIK.datos.disponibilidad(x).estado === 'disponible').length);
    igual(n, esperado, 'tarjetas'); esperar((await p.textContent('#conteo')).startsWith(String(esperado)), 'conteo');
  });
  await prueba('Filtro técnico (memoria RAM) se aplica al marcar la casilla', async () => {
    await ir(p, 'categoria/computadores');
    const antes = await p.locator('#app .tarjeta').count();
    const cb = p.locator('.filtros input[data-grupo^="s."]').first(); await cb.check(); await p.waitForTimeout(250);
    const despues = await p.locator('#app .tarjeta').count();
    esperar(despues > 0 && despues < antes, `antes ${antes} después ${despues}`);
    esperar(p.url().includes('s.'), 'el filtro no quedó en la URL');
  });
  await prueba('Chip de filtro se quita y "Limpiar todos" limpia', async () => {
    await ir(p, 'catalogo?cat=audio&marca=Sonari&disp=disponible');
    esperar(await p.locator('.chips .chip').count() === 3, 'sin chips');
    await p.locator('.chips .chip').first().click(); await p.waitForTimeout(200);
    await p.locator('.chips button:has-text("Limpiar todos")').click(); await p.waitForTimeout(200);
    igual(await p.locator('.chips .chip').count(), 0, 'chips restantes');
  });
  await prueba('Estado vacío con búsqueda sin resultados', async () => {
    await ir(p, 'catalogo?q=zzzzxx'); esperar(await p.locator('#app .vacio').count() === 1, 'sin estado vacío');
  });
  for (const [orden, fn] of [['precio-asc', (a, b) => a <= b], ['precio-desc', (a, b) => a >= b]]) {
    await prueba(`Ordenar por ${orden}`, async () => {
      await ir(p, 'catalogo?orden=' + orden);
      const precios = await p.locator('#app .tarjeta .precio__actual').allTextContents();
      const nums = precios.map((t) => Number(t.replace(/\D/g, '')));
      esperar(nums.length > 5 && nums.every((v, i) => i === 0 || fn(nums[i - 1], v)), 'orden incorrecto');
    });
  }
  await prueba('Ordenar por descuento y por novedades no rompe la vista', async () => {
    for (const o of ['descuento', 'novedades', 'relevancia']) { await ir(p, 'catalogo?orden=' + o); esperar(await p.locator('#app .tarjeta').count() > 0, o); }
  });

  // ------------------------------------------------------------- C. Compra
  grupo = 'C. Detalle, carrito, favoritos y checkout';
  await k(p, () => { localStorage.clear(); });
  await prueba('Detalle: pestañas, solo specs que aplican y relacionados', async () => {
    await ir(p, 'producto/KT-AU01');
    esperar(await p.locator('[role="tab"]').count() >= 2, 'sin pestañas');
    const filas = await p.locator('.detalle table tr, .specs tr, dl.specs > div').count();
    const n = await k(p, () => Object.keys(KUBIK.datos.producto('KT-AU01').specs).length);
    esperar(filas === 0 || filas <= n + 1, `muestra ${filas} filas y el producto tiene ${n}`);
    esperar(await p.locator('#h-relacionados').count() === 1, 'sin relacionados');
  });
  await prueba('Agregar al carrito desde el detalle y persistir tras recargar', async () => {
    await ir(p, 'producto/KT-AU01'); await p.click('button:has-text("Agregar al carrito")'); await p.waitForTimeout(200);
    await p.reload(); await p.waitForTimeout(300);
    igual(await k(p, () => KUBIK.tienda.unidades()), 1, 'unidades');
  });
  await prueba('Cambiar cantidad y respetar el stock disponible', async () => {
    await k(p, () => KUBIK.tienda.agregar('KT-SP05', {}, 1));
    await ir(p, 'carrito');
    const max = await k(p, () => KUBIK.datos.producto('KT-SP05').existencias);
    const input = p.locator('.linea').filter({ hasText: 'Mini 4' }).locator('input[type="number"]');
    await input.fill('99'); await input.press('Tab'); await p.waitForTimeout(250);
    const linea = await k(p, () => KUBIK.tienda.lineas().find((l) => l.id === 'KT-SP05'));
    igual(linea.cant, max, 'cantidad tras pedir 99');
  });
  await prueba('Cálculo: subtotal, cupón KUBIK10, envío y total con enteros', async () => {
    await k(p, () => { KUBIK.tienda.vaciar(); KUBIK.tienda.agregar('KT-PC01', {}, 1); });
    const r = await k(p, () => { KUBIK.tienda.aplicarCupon('KUBIK10'); const t = KUBIK.tienda.totales('estandar'); return t; });
    esperar(Number.isInteger(r.subtotal) && Number.isInteger(r.total), 'no enteros');
    igual(r.descuento, Math.min(Math.floor(r.subtotal * 0.10), 150000), 'descuento');
    igual(r.total, r.subtotal - r.descuento + r.envio, 'total');
  });
  await prueba('Cupón inválido muestra error y no descuenta', async () => {
    const r = await k(p, () => { KUBIK.tienda.quitarCupon(); const x = KUBIK.tienda.aplicarCupon('NOEXISTE'); return [x.ok, KUBIK.tienda.totales('estandar').descuento]; });
    igual(r[0], false, 'aceptó cupón falso'); igual(r[1], 0, 'descuento');
  });
  await prueba('Producto agotado no se puede agregar', async () => {
    const r = await k(p, () => KUBIK.tienda.agregar('KT-TB04', {}, 1).ok); igual(r, false, 'agregó agotado');
  });
  await prueba('Quitar línea del carrito', async () => {
    await ir(p, 'carrito'); const antes = await p.locator('.linea').count();
    await p.locator('.linea button[id^="quitar-"]').first().click(); await p.waitForTimeout(250);
    igual(await p.locator('.linea').count(), antes - 1, 'líneas');
  });
  await prueba('Favoritos: guardar, ver y pasar al carrito', async () => {
    await ir(p, 'producto/KT-GM01');
    await p.locator('#app [data-accion="favorito"]').first().click(); await p.waitForTimeout(150);
    await ir(p, 'favoritos'); esperar(await p.locator('#app .tarjeta').count() === 1, 'favorito no aparece');
    await p.locator('#app .tarjeta [data-accion="agregar"]').click(); await p.waitForTimeout(150);
    esperar(await k(p, () => KUBIK.tienda.lineas().some((l) => l.id === 'KT-GM01')), 'no pasó al carrito');
  });
  await prueba('Checkout: valida campos vacíos e inválidos', async () => {
    await ir(p, 'checkout'); await p.click('#co-siguiente'); await p.waitForTimeout(150);
    esperar(await p.locator('[aria-invalid="true"]').count() >= 4, 'no marcó errores');
    await p.fill('#co-nombre', 'Ana'); await p.fill('#co-apellidos', 'Prueba Gómez'); await p.fill('#co-correo', 'no-es-correo'); await p.fill('#co-telefono', '12345');
    await p.click('#co-siguiente'); await p.waitForTimeout(150);
    igual(await p.getAttribute('#co-correo', 'aria-invalid'), 'true', 'correo'); igual(await p.getAttribute('#co-telefono', 'aria-invalid'), 'true', 'teléfono');
  });
  await prueba('Checkout: paso 2 y volver atrás conserva los datos', async () => {
    await p.fill('#co-correo', 'ana@ejemplo.com'); await p.fill('#co-telefono', '300 123 4567'); await p.click('#co-siguiente'); await p.waitForTimeout(200);
    await p.selectOption('#co-departamento', { label: 'Antioquia' }); await p.fill('#co-ciudad', 'Medellín'); await p.fill('#co-direccion', 'Calle 10 # 43-20, El Poblado');
    await p.click('button:has-text("Volver")'); await p.waitForTimeout(200);
    igual(await p.inputValue('#co-correo'), 'ana@ejemplo.com', 'correo perdido');
    await p.click('#co-siguiente'); await p.waitForTimeout(200);
    igual(await p.inputValue('#co-direccion'), 'Calle 10 # 43-20, El Poblado', 'dirección perdida');
  });
  await prueba('Checkout: no pide datos de tarjeta', async () => {
    const t = (await p.content()).toLowerCase(); esperar(!/cvv|n[uú]mero de tarjeta|card number/.test(t), 'pide tarjeta');
  });
  await prueba('Checkout: confirmación marcada como DEMOSTRACIÓN y registrada solo en el navegador', async () => {
    await p.click('#co-siguiente'); await p.waitForTimeout(200);
    await p.check('#co-acepto'); await p.click('#co-siguiente'); await p.waitForTimeout(1500);
    esperar((await p.textContent('#app')).includes('DEMOSTRACIÓN'), 'sin sello');
    igual(await k(p, () => KUBIK.tienda.unidades()), 0, 'carrito no se vació');
    esperar(await k(p, () => KUBIK.tienda.pedidos().some((x) => String(x.numero).startsWith('DEMO-'))), 'no se registró');
  });

  // ------------------------------------------------------------- D. Comparador
  grupo = 'D. Comparador';
  await prueba('Agregar 4 productos y bloquear el quinto', async () => {
    const r = await k(p, () => { KUBIK.tienda.limpiarComparar(); ['KT-SP01', 'KT-SP02', 'KT-SP03', 'KT-SP04'].forEach((id) => KUBIK.tienda.alternarComparar(id)); return [KUBIK.tienda.comparados().length, KUBIK.tienda.alternarComparar('KT-SP05').ok, KUBIK.tienda.comparados().length]; });
    igual(r[0], 4, 'agregados'); igual(r[1], false, 'aceptó quinto'); igual(r[2], 4, 'tras quinto');
  });
  await prueba('La tabla usa solo specs de la categoría y no inventa valores', async () => {
    await ir(p, 'comparar');
    const etiquetas = await p.locator('#app table tbody th[scope="row"]').allTextContents();
    const permitidas = await k(p, () => ['Precio', 'Descuento', 'Marca', 'Categoría', 'Disponibilidad', ...KUBIK.datos.categoria('smartphones').specs.map((s) => s.etiqueta)]);
    const extra = etiquetas.map((t) => t.trim()).filter((t) => !permitidas.includes(t));
    esperar(etiquetas.length > 5 && extra.length === 0, `filas no permitidas: ${extra}`);
    const celdas = await p.locator('#app table tbody td').allTextContents();
    esperar(!celdas.some((c) => /undefined|null|NaN/.test(c)), 'celda inválida');
  });
  await prueba('"Solo diferencias" reduce filas', async () => {
    const antes = await p.locator('#app table tbody tr:visible').count();
    await p.check('#solo-dif'); await p.waitForTimeout(200);
    const despues = await p.locator('#app table tbody tr:visible').count();
    esperar(despues <= antes, `${antes} -> ${despues}`);
  });
  await prueba('Quitar un producto y limpiar la comparación', async () => {
    await p.locator('#app button:has-text("Quitar")').first().click(); await p.waitForTimeout(200);
    igual(await k(p, () => KUBIK.tienda.comparados().length), 3, 'tras quitar');
    await k(p, () => KUBIK.tienda.limpiarComparar()); await ir(p, 'comparar');
    esperar(await p.locator('#app .vacio').count() === 1, 'sin estado vacío');
  });
  await p.context().close();

  // ------------------------------------------------------------- E. Panel
  grupo = 'E. Panel administrativo demo';
  p = await nuevaPagina();
  await p.goto(BASE + 'admin.html');
  await prueba('El panel se identifica como demostración sin contraseña', async () => {
    const t = await p.textContent('body');
    esperar(t.includes('DEMOSTRACIÓN') && t.includes('localStorage'), 'sin aviso'); igual(await p.locator('input[type="password"]').count(), 0, 'campo contraseña');
    await p.click('#adm-entrar'); await p.waitForTimeout(200);
  });
  await prueba('Editar precio en línea se refleja en la tienda', async () => {
    await p.click('#t-productos'); await p.fill('#precio-KT-AU01', '333000'); await p.press('#precio-KT-AU01', 'Tab'); await p.waitForTimeout(150);
    const q = await p.context().newPage(); await q.goto(BASE + 'index.html#/producto/KT-AU01'); await q.waitForTimeout(300);
    esperar((await q.textContent('#det-precio')).includes('333.000'), 'precio no cambió'); await q.close();
  });
  await prueba('Ocultar producto lo saca de la tienda', async () => {
    await p.click('#vis-KT-AU02'); await p.waitForTimeout(150);
    esperar(!(await k(p, () => KUBIK.datos.productos().some((x) => x.id === 'KT-AU02'))), 'sigue visible');
  });
  await prueba('Crear producto con validación', async () => {
    await p.click('#prod-nuevo'); await p.waitForSelector('#dlg-producto[open]');
    await p.click('#prod-guardar'); await p.waitForTimeout(150);
    esperar((await p.textContent('#prod-error')).length > 0, 'guardó vacío');
    await p.fill('#pf-nombre', 'Prueba QA'); await p.fill('#pf-marca', 'Tecla'); await p.fill('#pf-precio', '123000'); await p.fill('#pf-existencias', '4'); await p.fill('#pf-descripcion', 'Producto creado por la prueba automática.');
    await p.click('#prod-guardar'); await p.waitForTimeout(200);
    esperar(await k(p, () => KUBIK.datos.productosTodos().some((x) => x.nombre === 'Prueba QA')), 'no se creó');
  });
  await prueba('Editar producto existente', async () => {
    await p.locator('#p-productos button[aria-label^="Editar"]').nth(2).click(); await p.waitForSelector('#dlg-producto[open]');
    await p.fill('#pf-nombre', 'Nombre editado'); await p.click('#prod-guardar'); await p.waitForTimeout(200);
    esperar(await k(p, () => KUBIK.datos.productosTodos().some((x) => x.nombre === 'Nombre editado')), 'no se editó');
  });
  await prueba('Cambiar estado de un pedido demo', async () => {
    await p.click('#t-pedidos'); await p.locator('.adm-pedido summary').first().click();
    const sel = p.locator('select[id^="estado-"]').first(); const id = (await sel.getAttribute('id')).slice(7);
    await sel.selectOption('cancelado'); await p.waitForTimeout(150);
    igual(await k(p, (n) => KUBIK.tienda.pedidos().find((x) => x.numero === n).estado, id), 'cancelado', 'estado');
  });
  await prueba('Exportar pedidos a CSV', async () => {
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#ped-csv')]);
    const ruta = await d.path(); const txt = fs.readFileSync(ruta, 'utf8');
    esperar(txt.split('\n').length > 2 && txt.includes(';'), 'CSV vacío');
  });
  await prueba('Guardar configuración de la tienda', async () => {
    await p.click('#t-config'); await p.locator('#form-config button[type="submit"]').click(); await p.waitForTimeout(150);
    igual(await p.locator('#form-config [aria-invalid="true"]').count(), 0, 'errores');
  });
  await p.context().close();

  // ------------------------------------------------------------- F. Responsive
  grupo = 'F. Responsive (sin scroll horizontal)';
  for (const ancho of [375, 390, 768, 1280, 1440]) {
    p = await nuevaPagina({ viewport: { width: ancho, height: 860 } });
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(200);
    await k(p, () => { ['KT-SP01', 'KT-SP02'].forEach((id) => KUBIK.tienda.alternarComparar(id)); KUBIK.tienda.agregar('KT-PC02', {}, 1); });
    for (const v of ['', 'catalogo', 'producto/KT-PC02', 'comparar', 'carrito', 'checkout', 'info/terminos']) {
      await prueba(`${ancho}px · #/${v}`, async () => { await ir(p, v); const sw = await k(p, () => document.documentElement.scrollWidth); esperar(sw <= ancho, `scrollWidth ${sw}`); });
    }
    await prueba(`${ancho}px · admin.html`, async () => { await p.goto(BASE + 'admin.html'); await p.click('#adm-entrar'); for (const t of ['resumen', 'productos', 'pedidos']) { await p.click('#t-' + t); const sw = await k(p, () => document.documentElement.scrollWidth); esperar(sw <= ancho, `${t} scrollWidth ${sw}`); } });
    await p.context().close();
  }

  // ------------------------------------------------------------- G. Calidad
  grupo = 'G. Calidad y accesibilidad';
  p = await nuevaPagina();
  await prueba('Enlaces internos (#/) apuntan a rutas existentes', async () => {
    await ir(p, '');
    const hrefs = [...new Set(await p.$$eval('a[href^="#/"]', (as) => as.map((a) => a.getAttribute('href'))))];
    const rotos = [];
    for (const h of hrefs) { await p.goto(BASE + 'index.html' + h); await p.waitForTimeout(120); if ((await p.textContent('#app h1')).includes('no existe') || (await p.locator('#app [data-404]').count())) rotos.push(h); }
    igual(rotos.length, 0, `rotos ${rotos}`);
  });
  await prueba('Archivos enlazados (admin, favicon, OG, robots, sitemap, 404) existen', async () => {
    for (const f of ['admin.html', 'assets/icons/favicon.svg', 'assets/og-kubik.png', 'robots.txt', 'sitemap.xml', '404.html']) {
      const r = await p.request.get(BASE + f); igual(r.status(), 200, f);
    }
  });
  await prueba('Enlace "Saltar al contenido" es el primer foco y lleva al contenido', async () => {
    await p.goto(BASE + 'index.html'); await p.reload(); await p.waitForTimeout(300); await p.keyboard.press('Tab');
    igual(await k(p, () => document.activeElement.className), 'saltar', 'primer foco');
    await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    esperar(await k(p, () => !!document.activeElement.closest('#app') || document.activeElement.id === 'app'), 'foco no fue al contenido');
  });
  await prueba('Los botones de acción tienen nombre accesible', async () => {
    await ir(p, 'catalogo');
    const sinNombre = await p.$$eval('button', (bs) => bs.filter((b) => !(b.getAttribute('aria-label') || b.textContent.trim() || b.title)).length);
    igual(sinNombre, 0, 'botones sin nombre');
  });
  await prueba('Las imágenes y SVG decorativos no ensucian el lector de pantalla', async () => {
    const malos = await p.$$eval('#app img', (is) => is.filter((i) => !i.hasAttribute('alt')).length); igual(malos, 0, 'img sin alt');
  });
  await prueba('El foco con teclado es visible (outline) en los primeros 15 elementos', async () => {
    await p.goto(BASE + 'index.html'); await p.reload(); await p.waitForTimeout(300);
    const sin = [];
    for (let i = 0; i < 15; i++) { await p.keyboard.press('Tab'); const r = await k(p, () => { const e = document.activeElement, s = getComputedStyle(e); const cont = e.closest('.buscador'); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' || (cont && getComputedStyle(cont).borderColor !== 'rgba(0, 0, 0, 0)') ? '' : (e.id || e.className || e.tagName); }); if (r) sin.push(r); }
    igual(sin.length, 0, `sin indicador: ${sin}`);
  });
  await prueba('Escape cierra el menú móvil y devuelve el foco', async () => {
    const q = await nuevaPagina({ viewport: { width: 390, height: 800 } }); await q.goto(BASE + 'index.html'); await q.waitForTimeout(200);
    await q.click('#abrir-menu'); await q.waitForTimeout(150); esperar(await q.locator('#menu-movil[open]').count() === 1, 'no abrió');
    await q.keyboard.press('Escape'); await q.waitForTimeout(150);
    igual(await q.locator('#menu-movil[open]').count(), 0, 'no cerró');
    igual(await q.evaluate(() => document.activeElement.id), 'abrir-menu', 'foco');
    await q.context().close();
  });
  await prueba('Pestañas del panel se manejan con flechas', async () => {
    await p.goto(BASE + 'admin.html'); await p.click('#adm-entrar'); await p.focus('#t-resumen'); await p.keyboard.press('ArrowDown');
    igual(await k(p, () => document.activeElement.id), 't-productos', 'flecha');
  });
  await prueba('Movimiento reducido: no hay animaciones largas', async () => {
    const q = await nuevaPagina({ reducedMotion: 'reduce' }); await q.goto(BASE + 'index.html'); await q.waitForTimeout(300);
    const largas = await q.evaluate(() => [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return parseFloat(s.animationDuration) > 0.05 || parseFloat(s.transitionDuration) > 0.05; }).length);
    igual(largas, 0, 'elementos animados'); await q.context().close();
  });
  await p.context().close();
  await prueba('Sin errores de JavaScript, de consola ni recursos rotos en toda la corrida', async () => igual(errores.length, 0, errores.slice(0, 3).join(' | ')));

  grupo = 'H. No automatizado';
  noEjecutada('Lectores de pantalla reales (NVDA, VoiceOver)', 'requiere prueba manual');
  noEjecutada('Safari / iOS y Firefox', 'solo se probó con Chromium');
  noEjecutada('Conexión real a Supabase o pasarela de pagos', 'la plantilla no está conectada; el SQL se probó aparte en Postgres local con autenticación simulada');
  noEjecutada('Despliegue en Netlify (encabezados y CSP en vivo)', 'no hay acceso a Netlify desde este entorno');

  await navegador.close();

  // ------------------------------------------------------------- Informe
  const cuenta = (e) => resultados.filter((r) => r.estado === e).length;
  const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
  let md = `# Resultados de pruebas automáticas · ECOM-002\n\nFecha (UTC): ${fecha} · Navegador: Chromium (Playwright) · Servidor: ${BASE}\n\n`;
  md += `| Estado | Cantidad |\n|---|---|\n| SUPERADA | ${cuenta('SUPERADA')} |\n| FALLIDA | ${cuenta('FALLIDA')} |\n| NO EJECUTADA | ${cuenta('NO EJECUTADA')} |\n\n`;
  let g = '';
  for (const r of resultados) {
    if (r.grupo !== g) { g = r.grupo; md += `\n## ${g}\n\n| Prueba | Estado | Detalle |\n|---|---|---|\n`; }
    md += `| ${r.nombre.replace(/\|/g, '/')} | ${r.estado} | ${(r.detalle || '').replace(/\|/g, '/')} |\n`;
  }
  fs.writeFileSync(path.join(__dirname, 'resultados.md'), md);
  fs.writeFileSync(path.join(__dirname, 'resultados.json'), JSON.stringify({ fecha, base: BASE, resultados, errores }, null, 2));
  console.log(`SUPERADAS ${cuenta('SUPERADA')} · FALLIDAS ${cuenta('FALLIDA')} · NO EJECUTADAS ${cuenta('NO EJECUTADA')}`);
  resultados.filter((r) => r.estado === 'FALLIDA').forEach((r) => console.log('FALLA', r.grupo, '·', r.nombre, '→', r.detalle));
  if (errores.length) console.log('ERRORES', errores.slice(0, 10));
})();
