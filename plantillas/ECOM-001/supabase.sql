-- =====================================================================
--  ECOM-001 · BASE DE DATOS EN SUPABASE (pedidos, productos y ajustes)
--  Cómo usarlo: en Supabase abre "SQL Editor" > "New query", pega TODO
--  este archivo y presiona "Run". Se puede volver a correr sin problema.
--
--  ANTES DE CORRERLO cambia el correo de la sección 7 por el correo con
--  el que el vendedor va a entrar al panel (admin.html).
--
--  Este archivo se genera con: node herramientas/generar-sql.js
--  La tienda NO cobra: los pedidos quedan registrados y el pago se
--  coordina aparte (contra entrega o enlace de pago del vendedor).
-- =====================================================================

-- 1. PRODUCTOS -------------------------------------------------------
-- "datos" guarda lo mismo que un producto de data.js (nombre, precio,
-- tallas, colores, dibujo, foto...). Visible y unidades van aparte.
create table if not exists public.productos (
  id          text primary key check (id ~ '^[A-Za-z0-9-]{2,20}$'),
  datos       jsonb   not null check (jsonb_typeof(datos) = 'object'),
  visible     boolean not null default true,
  existencias integer check (existencias >= 0),      -- vacío = sin límite
  actualizado timestamptz not null default now()
);

-- 2. AJUSTES DE LA TIENDA (una sola fila: marca, contacto, envíos, pagos)
create table if not exists public.ajustes (
  id    integer primary key default 1 check (id = 1),
  datos jsonb not null check (jsonb_typeof(datos) = 'object')
);

-- 3. PEDIDOS ---------------------------------------------------------
create table if not exists public.pedidos (
  id           bigint generated always as identity (start with 1001) primary key,
  creado_en    timestamptz not null default now(),
  cliente      jsonb   not null,          -- nombre, correo, telefono
  entrega      jsonb   not null,          -- método, dirección, ciudad, departamento
  pago         jsonb   not null,          -- método acordado (la tienda no cobra)
  items        jsonb   not null,          -- prendas con color, talla, cantidad y precio
  subtotal     integer not null,
  envio        integer not null,
  total        integer not null,
  estado       text    not null default 'nuevo'
               check (estado in ('nuevo','en_preparacion','enviado','entregado','cancelado')),
  pagado       boolean not null default false,
  nota_interna text    not null default '' check (length(nota_interna) <= 500)
);

-- 4. VENDEDORES (correos que pueden entrar al panel) ------------------
create table if not exists public.vendedores (
  email text primary key
);

create or replace function public.es_vendedor()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.vendedores
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 5. PERMISOS (seguridad por filas) -----------------------------------
alter table public.productos  enable row level security;
alter table public.ajustes    enable row level security;
alter table public.pedidos    enable row level security;
alter table public.vendedores enable row level security;  -- sin políticas: nadie la lee desde la web

drop policy if exists "Todos ven productos visibles" on public.productos;
create policy "Todos ven productos visibles" on public.productos
  for select to anon, authenticated using (visible or public.es_vendedor());

drop policy if exists "Vendedor gestiona productos" on public.productos;
create policy "Vendedor gestiona productos" on public.productos
  for all to authenticated using (public.es_vendedor()) with check (public.es_vendedor());

drop policy if exists "Todos leen ajustes" on public.ajustes;
create policy "Todos leen ajustes" on public.ajustes
  for select to anon, authenticated using (true);

drop policy if exists "Vendedor cambia ajustes" on public.ajustes;
create policy "Vendedor cambia ajustes" on public.ajustes
  for all to authenticated using (public.es_vendedor()) with check (public.es_vendedor());

-- Los compradores NO pueden leer pedidos: solo crearlos con la función de abajo.
drop policy if exists "Vendedor ve pedidos" on public.pedidos;
create policy "Vendedor ve pedidos" on public.pedidos
  for select to authenticated using (public.es_vendedor());

drop policy if exists "Vendedor actualiza pedidos" on public.pedidos;
create policy "Vendedor actualiza pedidos" on public.pedidos
  for update to authenticated using (public.es_vendedor()) with check (public.es_vendedor());

drop policy if exists "Vendedor borra pedidos" on public.pedidos;
create policy "Vendedor borra pedidos" on public.pedidos
  for delete to authenticated using (public.es_vendedor());

-- 6. FUNCIÓN PARA CREAR PEDIDOS ---------------------------------------
-- Precios, envío y total se calculan AQUÍ con los datos guardados,
-- así nadie puede cambiar un precio desde su navegador.
create or replace function public.crear_pedido(
  p_cliente jsonb, p_entrega jsonb, p_pago text, p_items jsonb
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_cfg     jsonb;
  v_metodo  jsonb;
  v_pago    jsonb;
  v_item    jsonb;
  v_prod    public.productos;
  v_cant    integer;
  v_precio  integer;
  v_items   jsonb := '[]'::jsonb;
  v_sub     integer := 0;
  v_envio   integer;
  v_id      bigint;
  v_nombre  text := trim(coalesce(p_cliente ->> 'nombre', ''));
  v_correo  text := lower(trim(coalesce(p_cliente ->> 'correo', '')));
  v_tel     text := regexp_replace(coalesce(p_cliente ->> 'telefono', ''), '[^0-9]', '', 'g');
  v_ent     text := coalesce(p_entrega ->> 'id', '');
  v_dir     text := trim(coalesce(p_entrega ->> 'direccion', ''));
  v_ciudad  text := trim(coalesce(p_entrega ->> 'ciudad', ''));
  v_depto   text := trim(coalesce(p_entrega ->> 'departamento', ''));
begin
  -- Freno sencillo contra envíos masivos.
  if (select count(*) from public.pedidos where creado_en > now() - interval '1 minute') >= 30 then
    raise exception 'Hay demasiados pedidos en este momento. Intenta de nuevo en un minuto.';
  end if;

  if length(v_nombre) < 3 or length(v_nombre) > 120 then raise exception 'Escribe tu nombre y apellido.'; end if;
  if v_correo !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$' or length(v_correo) > 160 then
    raise exception 'El correo no es válido.';
  end if;
  if length(v_tel) = 12 and left(v_tel, 2) = '57' then v_tel := substr(v_tel, 3); end if;
  if v_tel !~ '^3[0-9]{9}$' then raise exception 'El celular no es válido.'; end if;

  select datos -> 'config' into v_cfg from public.ajustes where id = 1;
  if v_cfg is null then raise exception 'La tienda no tiene ajustes guardados.'; end if;

  select m into v_metodo from jsonb_array_elements(v_cfg -> 'metodosEntrega') m where m ->> 'id' = v_ent;
  if v_metodo is null then raise exception 'Método de entrega inválido.'; end if;
  if v_ent <> 'recoger' and (length(v_dir) < 6 or length(v_ciudad) < 3 or v_depto = '') then
    raise exception 'Falta la dirección de entrega.';
  end if;
  if length(v_dir) > 200 or length(v_ciudad) > 80 or length(v_depto) > 60 then
    raise exception 'La dirección es demasiado larga.';
  end if;

  select m into v_pago from jsonb_array_elements(v_cfg -> 'metodosPago') m where m ->> 'id' = p_pago;
  if v_pago is null then raise exception 'Método de pago inválido.'; end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'El carrito está vacío o es inválido.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_cant := (v_item ->> 'cantidad')::integer;
    if v_cant is null or v_cant < 1 or v_cant > 10 then raise exception 'Cantidad inválida.'; end if;

    select * into v_prod from public.productos
      where id = v_item ->> 'id' and visible
      for update;                         -- evita vender dos veces la última unidad
    if not found or v_prod.datos ->> 'disponibilidad' = 'agotado' or v_prod.existencias = 0 then
      raise exception 'Un producto del carrito ya no está disponible.';
    end if;
    if not (v_prod.datos -> 'colores' ? (v_item ->> 'color')) or not (v_prod.datos -> 'tallas' ? (v_item ->> 'talla')) then
      raise exception 'El color o la talla de "%" ya no está disponible.', v_prod.datos ->> 'nombre';
    end if;
    if v_prod.existencias is not null then
      if v_prod.existencias < v_cant then
        raise exception 'Solo quedan % unidades de "%".', v_prod.existencias, v_prod.datos ->> 'nombre';
      end if;
      update public.productos set existencias = existencias - v_cant where id = v_prod.id;
    end if;

    v_precio := (v_prod.datos ->> 'precio')::integer;
    v_sub := v_sub + v_precio * v_cant;
    v_items := v_items || jsonb_build_object(
      'id', v_prod.id, 'nombre', v_prod.datos ->> 'nombre',
      'color', v_item ->> 'color', 'colorNombre', left(coalesce(v_item ->> 'colorNombre', v_item ->> 'color'), 40),
      'talla', v_item ->> 'talla', 'cantidad', v_cant, 'precio', v_precio);
  end loop;

  v_envio := case
    when coalesce((v_metodo ->> 'gratisConUmbral')::boolean, false) and v_sub >= (v_cfg ->> 'envioGratisDesde')::integer then 0
    else (v_metodo ->> 'costo')::integer end;

  insert into public.pedidos (cliente, entrega, pago, items, subtotal, envio, total)
  values (
    jsonb_build_object('nombre', v_nombre, 'correo', v_correo, 'telefono', v_tel),
    jsonb_build_object('id', v_ent, 'nombre', v_metodo ->> 'nombre',
      'direccion', case when v_ent = 'recoger' then '' else v_dir end,
      'ciudad', case when v_ent = 'recoger' then '' else v_ciudad end,
      'departamento', case when v_ent = 'recoger' then '' else v_depto end),
    jsonb_build_object('id', p_pago, 'nombre', v_pago ->> 'nombre'),
    v_items, v_sub, v_envio, v_sub + v_envio)
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'subtotal', v_sub, 'envio', v_envio, 'total', v_sub + v_envio);
end;
$$;

revoke all on function public.crear_pedido(jsonb, jsonb, text, jsonb) from public;
grant execute on function public.crear_pedido(jsonb, jsonb, text, jsonb) to anon, authenticated;
grant execute on function public.es_vendedor() to anon, authenticated;

-- Si el vendedor cancela un pedido, las unidades vuelven al inventario
-- (y si lo reactiva, se vuelven a descontar).
create or replace function public.devolver_existencias()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_signo integer;
  v_item  jsonb;
begin
  if new.estado = 'cancelado' and old.estado <> 'cancelado' then v_signo := 1;
  elsif old.estado = 'cancelado' and new.estado <> 'cancelado' then v_signo := -1;
  else return new;
  end if;
  for v_item in select value from jsonb_array_elements(new.items) loop
    update public.productos
      set existencias = greatest(0, existencias + v_signo * (v_item ->> 'cantidad')::integer)
      where id = v_item ->> 'id' and existencias is not null;
  end loop;
  return new;
end;
$$;

drop trigger if exists pedidos_existencias on public.pedidos;
create trigger pedidos_existencias after update of estado on public.pedidos
  for each row execute function public.devolver_existencias();

-- 7. CORREO DEL VENDEDOR  >>> CÁMBIALO <<< -----------------------------
insert into public.vendedores (email) values ('correo-del-vendedor@ejemplo.com')
on conflict do nothing;

-- 8. FOTOS DE PRODUCTOS (carpeta pública "productos") -----------------
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists "Vendedor sube fotos" on storage.objects;
create policy "Vendedor sube fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and public.es_vendedor());

drop policy if exists "Vendedor cambia fotos" on storage.objects;
create policy "Vendedor cambia fotos" on storage.objects
  for update to authenticated using (bucket_id = 'productos' and public.es_vendedor());

drop policy if exists "Vendedor borra fotos" on storage.objects;
create policy "Vendedor borra fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and public.es_vendedor());

-- 9. DATOS INICIALES (salen de js/data.js; se cargan solo si está vacío) -
insert into public.ajustes (id, datos) values (1, $json${"marca":{"nombre":"BRAVA Studio","nombreCorto":"BRAVA","eslogan":"Ropa con carácter para la calle","logo":{"texto":"BRAVA","sufijo":"studio","imagen":""},"legal":{"razonSocial":"BRAVA Studio S.A.S. (ficticia)","nit":"000.000.000-0 (ficticio)","ciudad":"Bogotá D.C."},"franja":["Nueva colección Lima Ácida ya disponible","Envío gratis desde {envioGratis} (condición demostrativa)","Cambios gratis durante {diasCambio} días (demostrativo)"],"hero":{"antetitulo":"Colección otoño urbano · Hecho en Colombia (demo)","titulo":["Viste","tu","propia","ruta"],"texto":"Prendas oversize, cortes amplios y colores que no piden permiso. Diseñadas para caminar la ciudad a tu manera.","boton":"Explorar la colección","productos":["BRV-005","BRV-001","BRV-009"]},"contacto":{"correo":"hola@brava.example","whatsapp":"+57 300 000 0000","whatsappEnlace":"573000000000","direccion":"Calle 00 # 00-00, Chapinero, Bogotá (ficticia)","horario":"Lunes a sábado, 10:00 a. m. a 7:00 p. m."}},"config":{"envioGratisDesde":250000,"diasCambio":30,"metodosEntrega":[{"id":"estandar","nombre":"Envío estándar","detalle":"3 a 5 días hábiles (demostrativo)","costo":12000,"gratisConUmbral":true},{"id":"express","nombre":"Envío express","detalle":"1 a 2 días hábiles en ciudades principales (demostrativo)","costo":22000},{"id":"recoger","nombre":"Recoger en tienda","detalle":"Bogotá · Chapinero (dirección ficticia)","costo":0}],"metodosPago":[{"id":"contraentrega","nombre":"Pago contra entrega","detalle":"Ilustrativo: en una tienda real se paga al recibir."},{"id":"pasarela","nombre":"Pago en línea (PSE, tarjeta, Nequi)","detalle":"Ilustrativo: requiere conectar una pasarela como Wompi, ePayco o Mercado Pago."}]}}$json$::jsonb)
on conflict (id) do nothing;

insert into public.productos (id, datos)
select * from (values
  ('BRV-001', $json${"nombre":"Camiseta Ruta Libre","tipo":"oversize","estampado":"grafico","categoria":"camisetas","coleccion":"lima-acida","precio":89900,"precioAnterior":null,"tallas":["S","M","L","XL"],"colores":["negro","marfil"],"lanzamiento":"2026-11-20","disponibilidad":"disponible","etiquetas":["nuevo","mas-vendido"],"relevancia":1,"descripcion":"Camiseta oversize de algodón peinado de 220 g con gráfico frontal en serigrafía. Hombro caído y cuello reforzado."}$json$::jsonb),
  ('BRV-002', $json${"nombre":"Camiseta Concreto","tipo":"camiseta","estampado":"logo","categoria":"camisetas","coleccion":"asfalto","precio":69900,"precioAnterior":null,"tallas":["XS","S","M","L","XL"],"colores":["concreto","negro","marfil"],"lanzamiento":"2026-08-02","disponibilidad":"disponible","etiquetas":["mas-vendido"],"relevancia":2,"descripcion":"El básico de la casa: corte recto, algodón 100 % y logo bordado pequeño en el pecho."}$json$::jsonb),
  ('BRV-003', $json${"nombre":"Camiseta Línea 26","tipo":"camiseta","estampado":"franja","categoria":"camisetas","coleccion":"domingo-libre","precio":59900,"precioAnterior":79900,"tallas":["S","M","L"],"colores":["malva","marfil"],"lanzamiento":"2026-06-15","disponibilidad":"pocas","etiquetas":["promo"],"relevancia":8,"descripcion":"Camiseta de algodón lavado con franja horizontal inspirada en las rutas de bus de la ciudad."}$json$::jsonb),
  ('BRV-004', $json${"nombre":"Camiseta Neón 09","tipo":"oversize","estampado":"numero","categoria":"camisetas","coleccion":"lima-acida","precio":84900,"precioAnterior":null,"tallas":["M","L","XL"],"colores":["ciruela","lima"],"lanzamiento":"2026-11-05","disponibilidad":"disponible","etiquetas":["nuevo"],"relevancia":5,"descripcion":"Oversize con número de dorsal estampado en la espalda y el frente. Tela pesada que no se deforma."}$json$::jsonb),
  ('BRV-005', $json${"nombre":"Hoodie Bravo","tipo":"hoodie","estampado":"grafico","categoria":"hoodies","coleccion":"lima-acida","precio":189900,"precioAnterior":null,"tallas":["S","M","L","XL"],"colores":["negro","ciruela"],"lanzamiento":"2026-11-18","disponibilidad":"disponible","etiquetas":["nuevo","mas-vendido"],"relevancia":3,"descripcion":"Hoodie de felpa perchada de 380 g, capota doble y bolsillo canguro. Gráfico frontal en relieve."}$json$::jsonb),
  ('BRV-006', $json${"nombre":"Hoodie Neblina","tipo":"hoodie","estampado":"liso","categoria":"hoodies","coleccion":"domingo-libre","precio":149900,"precioAnterior":179900,"tallas":["XS","S","M","L"],"colores":["malva","arena"],"lanzamiento":"2026-05-10","disponibilidad":"disponible","etiquetas":["promo"],"relevancia":9,"descripcion":"Hoodie liso de lavado suave, ideal para la ciclovía del domingo. Puños y pretina en rib."}$json$::jsonb),
  ('BRV-007', $json${"nombre":"Buzo Cuello Redondo Asfalto","tipo":"buzo","estampado":"logo","categoria":"hoodies","coleccion":"asfalto","precio":159900,"precioAnterior":null,"tallas":["S","M","L","XL"],"colores":["concreto","negro"],"lanzamiento":"2026-09-01","disponibilidad":"disponible","etiquetas":[],"relevancia":10,"descripcion":"Sudadera cuello redondo de felpa, logo bordado y costuras planas. Combina con todo."}$json$::jsonb),
  ('BRV-008', $json${"nombre":"Buzo Edición Lima","tipo":"buzo","estampado":"franja","categoria":"hoodies","coleccion":"lima-acida","precio":169900,"precioAnterior":null,"tallas":["M","L"],"colores":["lima"],"lanzamiento":"2026-11-25","disponibilidad":"pocas","etiquetas":["nuevo","edicion-limitada"],"relevancia":4,"descripcion":"Edición limitada de 150 unidades (ficticio) en verde lima con franja ciruela en las mangas."}$json$::jsonb),
  ('BRV-009', $json${"nombre":"Cargo Ruta Norte","tipo":"cargo","estampado":"liso","categoria":"pantalones","coleccion":"asfalto","precio":179900,"precioAnterior":null,"tallas":["28","30","32","34","36"],"colores":["oliva","negro","arena"],"lanzamiento":"2026-10-12","disponibilidad":"disponible","etiquetas":["mas-vendido"],"relevancia":6,"descripcion":"Pantalón cargo de dril pesado, bota amplia, seis bolsillos y cintura con cordón ajustable."}$json$::jsonb),
  ('BRV-010', $json${"nombre":"Jogger Parque","tipo":"jogger","estampado":"franja","categoria":"pantalones","coleccion":"domingo-libre","precio":129900,"precioAnterior":149900,"tallas":["S","M","L","XL"],"colores":["malva","concreto"],"lanzamiento":"2026-04-20","disponibilidad":"disponible","etiquetas":["promo"],"relevancia":12,"descripcion":"Jogger de felpa con franja lateral y puño en el tobillo. Para moverse sin pensar."}$json$::jsonb),
  ('BRV-011', $json${"nombre":"Jean Ancho Calle 19","tipo":"jean","estampado":"liso","categoria":"pantalones","coleccion":"asfalto","precio":169900,"precioAnterior":null,"tallas":["28","30","32","34"],"colores":["denim","negro"],"lanzamiento":"2026-09-22","disponibilidad":"disponible","etiquetas":[],"relevancia":11,"descripcion":"Jean de corte ancho, tiro alto y denim rígido de 13 oz con lavado medio."}$json$::jsonb),
  ('BRV-012', $json${"nombre":"Cargo Ácido","tipo":"cargo","estampado":"liso","categoria":"pantalones","coleccion":"lima-acida","precio":189900,"precioAnterior":null,"tallas":["30","32","34"],"colores":["ciruela"],"lanzamiento":"2026-11-12","disponibilidad":"agotado","etiquetas":["nuevo"],"relevancia":14,"descripcion":"Cargo en ciruela con cremalleras lima en los bolsillos laterales. Agotado en la demostración."}$json$::jsonb),
  ('BRV-013', $json${"nombre":"Bomber Tráfico","tipo":"bomber","estampado":"liso","categoria":"chaquetas","coleccion":"lima-acida","precio":269900,"precioAnterior":null,"tallas":["S","M","L","XL"],"colores":["negro","oliva"],"lanzamiento":"2026-11-01","disponibilidad":"disponible","etiquetas":["nuevo"],"relevancia":7,"descripcion":"Bomber acolchada con forro interior lima, puños en rib y bolsillo para el celular en la manga."}$json$::jsonb),
  ('BRV-014', $json${"nombre":"Chaqueta Jean Taller","tipo":"chaqueta-jean","estampado":"liso","categoria":"chaquetas","coleccion":"asfalto","precio":229900,"precioAnterior":259900,"tallas":["S","M","L"],"colores":["denim","negro"],"lanzamiento":"2026-03-15","disponibilidad":"disponible","etiquetas":["promo"],"relevancia":13,"descripcion":"Chaqueta de jean clásica con botones metálicos y parche bordado BRAVA en la espalda."}$json$::jsonb),
  ('BRV-015', $json${"nombre":"Cortavientos Domingo","tipo":"cortavientos","estampado":"franja","categoria":"chaquetas","coleccion":"domingo-libre","precio":199900,"precioAnterior":null,"tallas":["S","M","L","XL"],"colores":["malva","ladrillo"],"lanzamiento":"2026-07-07","disponibilidad":"pocas","etiquetas":[],"relevancia":15,"descripcion":"Cortavientos liviano, repelente al agua, con capota guardable y franja contrastante."}$json$::jsonb),
  ('BRV-016', $json${"nombre":"Gorra Brava 5 Paneles","tipo":"gorra","estampado":"logo","categoria":"accesorios","coleccion":"asfalto","precio":69900,"precioAnterior":null,"tallas":["Única"],"colores":["negro","arena"],"lanzamiento":"2026-08-18","disponibilidad":"disponible","etiquetas":["mas-vendido"],"relevancia":16,"descripcion":"Gorra de cinco paneles en algodón con logo bordado y cierre ajustable."}$json$::jsonb),
  ('BRV-017', $json${"nombre":"Gorro Lima","tipo":"gorro","estampado":"logo","categoria":"accesorios","coleccion":"lima-acida","precio":49900,"precioAnterior":null,"tallas":["Única"],"colores":["lima"],"lanzamiento":"2026-11-22","disponibilidad":"disponible","etiquetas":["nuevo"],"relevancia":17,"descripcion":"Gorro de punto con doblez y etiqueta tejida. Una sola talla y un solo color: lima."}$json$::jsonb),
  ('BRV-018', $json${"nombre":"Tote Mercado","tipo":"bolso","estampado":"grafico","categoria":"accesorios","coleccion":"domingo-libre","precio":39900,"precioAnterior":49900,"tallas":["Única"],"colores":["marfil"],"lanzamiento":"2026-02-11","disponibilidad":"disponible","etiquetas":["promo"],"relevancia":19,"descripcion":"Bolso tote de lona gruesa con gráfico frontal. Aguanta el mercado de la semana."}$json$::jsonb),
  ('BRV-019', $json${"nombre":"Riñonera Ruta","tipo":"rinonera","estampado":"liso","categoria":"accesorios","coleccion":"asfalto","precio":89900,"precioAnterior":null,"tallas":["Única"],"colores":["negro","oliva"],"lanzamiento":"2026-10-01","disponibilidad":"disponible","etiquetas":[],"relevancia":18,"descripcion":"Riñonera de nailon resistente, dos compartimentos y correa ajustable para cruzar al pecho."}$json$::jsonb),
  ('BRV-020', $json${"nombre":"Medias Pack x3","tipo":"medias","estampado":"franja","categoria":"accesorios","coleccion":"domingo-libre","precio":44900,"precioAnterior":null,"tallas":["35-38","39-43"],"colores":["marfil","malva"],"lanzamiento":"2026-06-01","disponibilidad":"disponible","etiquetas":[],"relevancia":20,"descripcion":"Paquete de tres pares de medias altas de algodón con franjas tejidas."}$json$::jsonb)
) as v(id, datos)
where not exists (select 1 from public.productos);
