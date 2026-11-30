-- =====================================================================
--  TIENDA CON PEDIDOS · Base de datos en Supabase
--  Cómo usarlo: en Supabase abre "SQL Editor" > "New query", pega TODO
--  este archivo y presiona "Run". Se puede volver a correr sin problema.
--
--  ANTES DE CORRERLO cambia el correo de la sección 6 por el correo
--  con el que el vendedor va a entrar al panel.
-- =====================================================================

-- 1. PRODUCTOS -------------------------------------------------------
create table if not exists public.productos (
  id          bigint generated always as identity primary key,
  nombre      text    not null,
  descripcion text    not null default '',
  precio      integer not null check (precio >= 0),
  categoria   text    not null default 'General',
  imagen_url  text    not null default '',
  visible     boolean not null default true,
  orden       integer not null default 0,
  disponible  boolean not null default true,   -- false = "Agotado" (se ve pero no se vende)
  existencias integer check (existencias >= 0), -- vacío = sin límite de unidades
  creado_en   timestamptz not null default now()
);

-- Si la base ya existía de una versión anterior, agrega las columnas nuevas
alter table public.productos add column if not exists disponible boolean not null default true;
alter table public.productos add column if not exists existencias integer check (existencias >= 0);

-- 2. PEDIDOS ---------------------------------------------------------
create table if not exists public.pedidos (
  id                bigint generated always as identity (start with 1001) primary key,
  creado_en         timestamptz not null default now(),
  cliente_nombre    text    not null,
  cliente_telefono  text    not null,
  cliente_direccion text    not null,
  cliente_ciudad    text    not null default '',
  notas             text    not null default '',
  metodo_pago       text    not null,
  items             jsonb   not null,
  total             integer not null,
  estado            text    not null default 'nuevo'
                    check (estado in ('nuevo','en_produccion','enviado','entregado','cancelado')),
  pagado            boolean not null default false
);

-- 3. VENDEDORES (correos que pueden entrar al panel) ------------------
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

-- 4. PERMISOS (seguridad por filas) -----------------------------------
alter table public.productos  enable row level security;
alter table public.pedidos    enable row level security;
alter table public.vendedores enable row level security;  -- sin políticas: nadie la lee desde la web

drop policy if exists "Todos ven productos visibles" on public.productos;
create policy "Todos ven productos visibles" on public.productos
  for select to anon, authenticated
  using (visible or public.es_vendedor());

drop policy if exists "Vendedor gestiona productos" on public.productos;
create policy "Vendedor gestiona productos" on public.productos
  for all to authenticated
  using (public.es_vendedor()) with check (public.es_vendedor());

-- Los compradores NO pueden leer pedidos. Solo crearlos con la función de abajo.
drop policy if exists "Vendedor ve pedidos" on public.pedidos;
create policy "Vendedor ve pedidos" on public.pedidos
  for select to authenticated using (public.es_vendedor());

drop policy if exists "Vendedor actualiza pedidos" on public.pedidos;
create policy "Vendedor actualiza pedidos" on public.pedidos
  for update to authenticated
  using (public.es_vendedor()) with check (public.es_vendedor());

drop policy if exists "Vendedor borra pedidos" on public.pedidos;
create policy "Vendedor borra pedidos" on public.pedidos
  for delete to authenticated using (public.es_vendedor());

-- 5. FUNCIÓN PARA CREAR PEDIDOS ---------------------------------------
-- Los precios se toman de la tabla de productos (no del navegador),
-- así nadie puede cambiar el precio desde su computador.
create or replace function public.crear_pedido(
  p_nombre text, p_telefono text, p_direccion text, p_ciudad text,
  p_notas text, p_metodo text, p_items jsonb
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_item     jsonb;
  v_prod     public.productos;
  v_cant     integer;
  v_items    jsonb := '[]'::jsonb;
  v_total    integer := 0;
  v_id       bigint;
begin
  if coalesce(trim(p_nombre), '') = '' or coalesce(trim(p_telefono), '') = ''
     or coalesce(trim(p_direccion), '') = '' or coalesce(trim(p_metodo), '') = '' then
    raise exception 'Faltan datos obligatorios';
  end if;
  if length(p_nombre) > 120 or length(p_telefono) > 30 or length(p_direccion) > 250
     or length(coalesce(p_ciudad, '')) > 80 or length(coalesce(p_notas, '')) > 500
     or length(p_metodo) > 60 then
    raise exception 'Algún dato es demasiado largo';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 50 then
    raise exception 'El carrito está vacío o es inválido';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_cant := (v_item ->> 'cantidad')::integer;
    if v_cant is null or v_cant < 1 or v_cant > 99 then
      raise exception 'Cantidad inválida';
    end if;
    select * into v_prod from public.productos
      where id = (v_item ->> 'id')::bigint and visible
      for update;  -- evita vender la misma última unidad dos veces
    if not found or not v_prod.disponible
       or (v_prod.existencias is not null and v_prod.existencias = 0) then
      raise exception 'Un producto ya no está disponible';
    end if;
    if v_prod.existencias is not null and v_prod.existencias < v_cant then
      raise exception 'Solo quedan % de "%"', v_prod.existencias, v_prod.nombre;
    end if;
    if v_prod.existencias is not null then
      update public.productos set existencias = existencias - v_cant where id = v_prod.id;
    end if;
    v_total := v_total + v_prod.precio * v_cant;
    v_items := v_items || jsonb_build_object(
      'id', v_prod.id, 'nombre', v_prod.nombre,
      'precio', v_prod.precio, 'cantidad', v_cant);
  end loop;

  insert into public.pedidos (cliente_nombre, cliente_telefono, cliente_direccion,
    cliente_ciudad, notas, metodo_pago, items, total)
  values (trim(p_nombre), trim(p_telefono), trim(p_direccion),
    trim(coalesce(p_ciudad, '')), trim(coalesce(p_notas, '')), trim(p_metodo), v_items, v_total)
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'total', v_total, 'items', v_items);
end;
$$;

revoke all on function public.crear_pedido(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.crear_pedido(text, text, text, text, text, text, jsonb) to anon, authenticated;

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
      where id = (v_item ->> 'id')::bigint and existencias is not null;
  end loop;
  return new;
end;
$$;

drop trigger if exists pedidos_existencias on public.pedidos;
create trigger pedidos_existencias after update of estado on public.pedidos
  for each row execute function public.devolver_existencias();

-- Avisos en vivo al panel cuando entra un pedido
do $$
begin
  alter publication supabase_realtime add table public.pedidos;
exception when duplicate_object then null;
end $$;

-- 6. CORREO DEL VENDEDOR  >>> CÁMBIALO <<< -----------------------------
insert into public.vendedores (email) values ('correo-del-vendedor@ejemplo.com')
on conflict do nothing;

-- 7. FOTOS DE PRODUCTOS (carpeta pública "productos") -----------------
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists "Vendedor sube fotos" on storage.objects;
create policy "Vendedor sube fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'productos' and public.es_vendedor());

drop policy if exists "Vendedor cambia fotos" on storage.objects;
create policy "Vendedor cambia fotos" on storage.objects
  for update to authenticated
  using (bucket_id = 'productos' and public.es_vendedor());

drop policy if exists "Vendedor borra fotos" on storage.objects;
create policy "Vendedor borra fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'productos' and public.es_vendedor());

-- 8. PRODUCTOS DE EJEMPLO (bórralos luego desde el panel) --------------
insert into public.productos (nombre, descripcion, precio, categoria, orden)
select * from (values
  ('Torta de chocolate (1 lb)', 'Bizcocho húmedo de chocolate con ganache. Para 8 a 10 porciones.', 48000, 'Tortas', 1),
  ('Torta de zanahoria (1 lb)', 'Con nueces y crema de queso. Para 8 a 10 porciones.', 45000, 'Tortas', 2),
  ('Cheesecake de frutos rojos', 'Base de galleta, queso crema y salsa de frutos rojos.', 52000, 'Tortas', 3),
  ('Caja de 6 cupcakes', 'Sabores surtidos: vainilla, chocolate y red velvet.', 30000, 'Postres', 4),
  ('Brownies x 9', 'Brownies de chocolate con nueces, en caja de regalo.', 27000, 'Postres', 5),
  ('Galletas artesanales x 12', 'Galletas de mantequilla y chips de chocolate.', 18000, 'Galletas', 6),
  ('Alfajores x 6', 'Rellenos de arequipe y cubiertos de coco.', 21000, 'Galletas', 7),
  ('Ancheta dulce', 'Caja con brownies, galletas, alfajores y tarjeta personalizada.', 75000, 'Regalos', 8)
) as v(nombre, descripcion, precio, categoria, orden)
where not exists (select 1 from public.productos);
