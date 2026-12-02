/* =====================================================================
   Genera supabase.sql a partir de js/data.js (productos y ajustes).
   Uso, desde la carpeta ECOM-001:   node herramientas/generar-sql.js
   Vuelva a ejecutarlo si cambia data.js antes de crear la base de datos.
   ===================================================================== */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const contexto = {};
vm.createContext(contexto);
vm.runInContext(`${fs.readFileSync(path.join(raiz, 'js/data.js'), 'utf8')}; this.TIENDA = TIENDA;`, contexto);
const T = contexto.TIENDA;

// Los mismos campos que el panel puede editar (ver js/fuente.js).
const ajustes = { marca: {}, config: {} };
['nombre', 'nombreCorto', 'eslogan', 'logo', 'legal', 'franja', 'hero', 'contacto'].forEach((k) => { ajustes.marca[k] = T.marca[k]; });
['envioGratisDesde', 'diasCambio', 'metodosEntrega', 'metodosPago'].forEach((k) => { ajustes.config[k] = T.config[k]; });

const json = (o) => `$json$${JSON.stringify(o)}$json$::jsonb`;
const productos = T.productos.map((p) => {
  const { id, ...datos } = p;
  return `  ('${id}', ${json(datos)})`;
}).join(',\n');

const plantilla = fs.readFileSync(path.join(__dirname, 'supabase-esquema.sql'), 'utf8');
const salida = plantilla
  .replace('-- {{AJUSTES}}', `insert into public.ajustes (id, datos) values (1, ${json(ajustes)})\non conflict (id) do nothing;`)
  .replace('-- {{PRODUCTOS}}', `insert into public.productos (id, datos)\nselect * from (values\n${productos}\n) as v(id, datos)\nwhere not exists (select 1 from public.productos);`);
fs.writeFileSync(path.join(raiz, 'supabase.sql'), salida);
console.log(`supabase.sql generado con ${T.productos.length} productos.`);
