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
-- {{AJUSTES}}

-- {{PRODUCTOS}}
