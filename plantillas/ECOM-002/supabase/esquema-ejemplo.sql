-- =====================================================================
-- ECOM-002 · KUBIK Tech · ESQUEMA DE EJEMPLO para Supabase (PostgreSQL)
-- ---------------------------------------------------------------------
-- ADVERTENCIAS (léalas antes de usarlo):
--  1. Es un PUNTO DE PARTIDA, no una configuración lista para producción.
--     La plantilla publicada NO está conectada a esta base: funciona solo
--     con datos en el navegador (localStorage).
--  2. Revise y pruebe cada política con su propio proyecto antes de recibir
--     pedidos reales. Una política mal escrita puede exponer datos personales
--     (Ley 1581 de 2012).
--  3. La llave "service_role" salta todas las políticas: NUNCA la ponga en
--     archivos del navegador (js/), en el repositorio ni en el ZIP.
--  4. Los administradores se crean A MANO en la tabla public.administradores
--     (después de crear el usuario en Authentication). No hay registro abierto.
--  5. Los pagos con tarjeta deben ir por una pasarela certificada (PCI DSS).
--     Esta base no guarda datos de tarjetas y no debe hacerlo.
--  6. El precio y el stock se recalculan en el servidor (función crear_pedido):
--     nunca confíe en el total que envía el navegador.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Administradores ----------
create table if not exists public.administradores (
  user_id uuid primary key,
  correo text not null,
  creado_en timestamptz not null default now()
);

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.administradores where user_id = auth.uid());
$$;

-- ---------- Catálogo ----------
create table if not exists public.categorias (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  nombre text not null check (char_length(nombre) between 2 and 60),
  corto text,
  descripcion text,
  icono text,
  tono text check (tono ~ '^#[0-9A-Fa-f]{6}$'),
  orden int not null default 0,
  visible boolean not null default true,
  specs jsonb not null default '[]'::jsonb   -- [{clave, nombre, unidad, filtro, num, mejor}]
);

create table if not exists public.productos (
  id text primary key check (id ~ '^[A-Z0-9-]{3,20}$'),
  categoria text not null references public.categorias(id) on update cascade,
  nombre text not null check (char_length(nombre) between 2 and 80),
  marca text not null,
  precio integer not null check (precio > 0),                 -- pesos enteros, IVA incluido
  precio_anterior integer check (precio_anterior is null or precio_anterior > precio),
  descripcion text not null,
  caracteristicas text[] not null default '{}',
  specs jsonb not null default '{}'::jsonb,                   -- solo las que aplican
  variantes jsonb not null default '[]'::jsonb,
  etiquetas text[] not null default '{}',
  existencias integer not null default 0 check (existencias >= 0),
  imagen text,                                               -- ruta a foto real (opcional)
  visual jsonb,                                              -- dibujo SVG de respaldo
  visible boolean not null default true,
  fecha date not null default current_date,
  actualizado_en timestamptz not null default now()
);
create index if not exists productos_categoria_idx on public.productos(categoria);

-- ---------- Pedidos ----------
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity,
  estado text not null default 'nuevo'
    check (estado in ('nuevo','preparando','enviado','entregado','cancelado')),
  cliente jsonb not null,          -- nombre, apellidos, correo, telefono (sin datos financieros)
  entrega jsonb not null,          -- metodo, departamento, ciudad, direccion, complemento
  metodo_pago text not null check (metodo_pago in ('contraentrega','transferencia','pasarela')),
  subtotal integer not null check (subtotal >= 0),
  descuento integer not null default 0 check (descuento >= 0),
  envio integer not null default 0 check (envio >= 0),
  total integer not null check (total >= 0),
  acepta_datos boolean not null check (acepta_datos),       -- autorización Ley 1581
  creado_en timestamptz not null default now()
);

create table if not exists public.pedido_items (
  pedido_id uuid not null references public.pedidos(id) on delete cascade,
  linea int not null,
  producto_id text not null references public.productos(id),
  nombre text not null,
  seleccion jsonb not null default '{}'::jsonb,
  cantidad int not null check (cantidad between 1 and 10),
  precio_unitario integer not null check (precio_unitario > 0),
  primary key (pedido_id, linea)
);

-- ---------- RLS ----------
alter table public.administradores enable row level security;
alter table public.categorias      enable row level security;
alter table public.productos       enable row level security;
alter table public.pedidos         enable row level security;
alter table public.pedido_items    enable row level security;

-- Administradores: cada admin solo se ve a sí mismo; nadie se agrega desde el navegador.
drop policy if exists adm_self on public.administradores;
create policy adm_self on public.administradores for select to authenticated using (user_id = auth.uid());

-- Catálogo: el público lee lo visible; solo admins escriben.
drop policy if exists cat_leer on public.categorias;
create policy cat_leer on public.categorias for select to anon, authenticated
  using (visible or public.es_admin());
drop policy if exists cat_admin on public.categorias;
create policy cat_admin on public.categorias for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

drop policy if exists prod_leer on public.productos;
create policy prod_leer on public.productos for select to anon, authenticated
  using ((visible and exists (select 1 from public.categorias c where c.id = categoria and c.visible)) or public.es_admin());
drop policy if exists prod_admin on public.productos;
create policy prod_admin on public.productos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- Pedidos: el público NO lee ni inserta directo (solo vía crear_pedido). Admins leen y cambian estado.
drop policy if exists ped_admin_leer on public.pedidos;
create policy ped_admin_leer on public.pedidos for select to authenticated using (public.es_admin());
drop policy if exists ped_admin_estado on public.pedidos;
create policy ped_admin_estado on public.pedidos for update to authenticated
  using (public.es_admin()) with check (public.es_admin());
drop policy if exists items_admin_leer on public.pedido_items;
create policy items_admin_leer on public.pedido_items for select to authenticated using (public.es_admin());

revoke insert, update, delete on public.pedidos, public.pedido_items from anon;
revoke insert, delete on public.pedidos, public.pedido_items from authenticated;
revoke all on public.administradores from anon;
revoke insert, update, delete on public.administradores from authenticated;

-- ---------- Crear pedido (precio y stock calculados en el servidor) ----------
-- items: [{"id":"KT-SP01","seleccion":{"almacenamiento":"256 GB"},"cantidad":1}]
-- Nota: este ejemplo ignora los recargos por variante ("extra"); súmelos aquí si los usa.
create or replace function public.crear_pedido(
  p_cliente jsonb, p_entrega jsonb, p_metodo_pago text, p_items jsonb, p_acepta boolean
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  it jsonb; prod public.productos; n int := 0; sub int := 0; env int; v_id uuid; v_num bigint; cant int;
begin
  if p_acepta is not true then raise exception 'Debe autorizar el tratamiento de datos'; end if;
  if coalesce(p_cliente->>'correo','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Correo inválido'; end if;
  if regexp_replace(coalesce(p_cliente->>'telefono',''), '\D', '', 'g') !~ '^(57)?3\d{9}$' then raise exception 'Teléfono inválido'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'Carrito vacío o demasiado grande'; end if;

  insert into public.pedidos (cliente, entrega, metodo_pago, subtotal, total, acepta_datos)
  values (p_cliente, p_entrega, p_metodo_pago, 0, 0, true) returning id, numero into v_id, v_num;

  for it in select * from jsonb_array_elements(p_items) loop
    cant := (it->>'cantidad')::int;
    if cant is null or cant < 1 or cant > 10 then raise exception 'Cantidad inválida'; end if;
    select * into prod from public.productos where id = it->>'id' and visible
      and exists (select 1 from public.categorias c where c.id = productos.categoria and c.visible) for update;
    if not found then raise exception 'Producto no disponible: %', it->>'id'; end if;
    if prod.existencias < cant then raise exception 'Sin existencias suficientes: %', prod.id; end if;
    update public.productos set existencias = existencias - cant where id = prod.id;
    n := n + 1;
    insert into public.pedido_items values (v_id, n, prod.id, prod.marca || ' ' || prod.nombre,
      coalesce(it->'seleccion','{}'::jsonb), cant, prod.precio);
    sub := sub + prod.precio * cant;
  end loop;

  env := case p_entrega->>'metodo'
           when 'recoger' then 0
           when 'express' then 29000
           when 'estandar' then case when sub >= 300000 then 0 else 15000 end
         end;
  if env is null then raise exception 'Método de entrega inválido'; end if;

  update public.pedidos set subtotal = sub, envio = env, total = sub + env where id = v_id;
  return jsonb_build_object('numero', v_num, 'subtotal', sub, 'envio', env, 'total', sub + env);
end $$;

revoke all on function public.crear_pedido(jsonb, jsonb, text, jsonb, boolean) from public;
grant execute on function public.crear_pedido(jsonb, jsonb, text, jsonb, boolean) to anon, authenticated;
