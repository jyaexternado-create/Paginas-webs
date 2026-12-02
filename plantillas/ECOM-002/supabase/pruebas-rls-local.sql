-- Pruebas de políticas RLS en un Postgres LOCAL (después de simulacion-auth-local.sql y esquema-ejemplo.sql). NO ejecutar en producción: inserta datos de prueba.
\set ON_ERROR_STOP 0
\pset footer off
insert into categorias (id,nombre,visible) values ('audio','Audio',true),('oculta','Oculta',false);
insert into productos (id,categoria,nombre,marca,precio,descripcion,existencias,visible) values
 ('KT-AU01','audio','Pulse','Sonari',100000,'Desc',5,true),
 ('KT-AU02','audio','Oculto','Sonari',50000,'Desc',5,false),
 ('KT-X01','oculta','En cat oculta','Sonari',50000,'Desc',5,true);
insert into administradores values ('11111111-1111-1111-1111-111111111111','admin@ejemplo.com');
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
revoke insert, update, delete on public.pedidos, public.pedido_items from anon;
revoke insert, delete on public.pedidos, public.pedido_items from authenticated;
revoke all on public.administradores from anon;
revoke insert, update, delete on public.administradores from authenticated;
\echo '== P1 anon ve solo 1 producto (visible y en categoría visible)'
set role anon; select count(*) from productos; 
\echo '== P2 anon no ve pedidos ni puede insertarlos directo'
select count(*) from pedidos;
insert into pedidos (cliente,entrega,metodo_pago,subtotal,total,acepta_datos) values ('{}','{}','contraentrega',0,0,true);
\echo '== P3 anon no puede cambiar precios'
update productos set precio = 1 where id='KT-AU01'; reset role; select precio from productos where id='KT-AU01'; set role anon;
\echo '== P4 crear_pedido: 2 x 100.000 + estándar 15.000 = 215.000 (ignora precio enviado)'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"300 123 4567"}','{"metodo":"estandar"}','contraentrega','[{"id":"KT-AU01","cantidad":2,"precio":1}]',true);
\echo '== P5 envío gratis desde 300.000 (3 x 100.000)'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"3001234567"}','{"metodo":"estandar"}','contraentrega','[{"id":"KT-AU01","cantidad":3}]',true);
\echo '== P6 sin stock (quedan 0) debe fallar'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"3001234567"}','{"metodo":"estandar"}','contraentrega','[{"id":"KT-AU01","cantidad":1}]',true);
\echo '== P7 producto oculto debe fallar'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"3001234567"}','{"metodo":"estandar"}','contraentrega','[{"id":"KT-AU02","cantidad":1}]',true);
\echo '== P8 sin autorización de datos debe fallar'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"3001234567"}','{"metodo":"estandar"}','contraentrega','[{"id":"KT-AU02","cantidad":1}]',false);
\echo '== P9 usuario autenticado NO admin no ve pedidos ni se agrega como admin'
reset role; set role authenticated; set request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222"}';
select count(*) from pedidos;
insert into administradores values ('22222222-2222-2222-2222-222222222222','x@x.com');
update productos set precio = 1;
\echo '== P10 admin ve 2 pedidos, 3 productos, y cambia estado'
set request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111"}';
select count(*) as pedidos from pedidos; select count(*) as productos from productos;
update pedidos set estado='enviado' where numero=1 returning numero, estado;
update pedidos set estado='perdido' where numero=1;
reset role;
\echo '== P11 stock final de KT-AU01 = 0'
select existencias from productos where id='KT-AU01';
\echo '== P12 producto visible en categoría oculta debe fallar'
select crear_pedido('{"nombre":"Ana","correo":"ana@ejemplo.com","telefono":"3001234567"}','{"metodo":"express"}','contraentrega','[{"id":"KT-X01","cantidad":1}]',true);
