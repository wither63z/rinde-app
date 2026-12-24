-- Pruebas de 0010 con RLS activo y datos ficticios. Cualquier fallo corta con error. Todo se deshace al final.
begin;

create function pg_temp.entrar(quien text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', quien)::text, true);
  perform set_config('role', case when quien = '' then 'anon' else 'authenticated' end, true);
end $$;
create function pg_temp.igual(caso text, obtenido anyelement, esperado anyelement) returns void language plpgsql as $$
begin
  if obtenido is distinct from esperado then raise exception 'FALLO %: % en lugar de %', caso, obtenido, esperado; end if;
  raise notice 'OK %', caso;
end $$;
-- Filas que una orden cambió de verdad: RLS no da error, simplemente no toca la fila.
create function pg_temp.filas(orden text) returns integer language plpgsql as $$
declare n integer;
begin
  execute orden;
  get diagnostics n = row_count;
  return n;
end $$;

insert into public.profiles (id, role) values ('ana_demo', 'usuario'), ('beto_demo', 'usuario'), ('ines_demo', 'inspector');
insert into public.price_alerts (id, reporter_id, product_name, category, alert_type, description, status, created_at)
select ('00000000-0000-0000-0000-00000000000' || n)::uuid, autor, 'Producto Demo ' || n, 'despensa', 'oferta_falsa',
       'Reporte ficticio de prueba', estado, now() - dias * interval '1 day'
from (values (1, 'ana_demo', 'pendiente', 1), (2, 'ana_demo', 'verificado', 1), (3, 'beto_demo', 'pendiente', 1),
             (4, 'beto_demo', 'pendiente', 17), (5, 'beto_demo', 'pendiente', 15), (6, 'beto_demo', 'verificado', 40),
             (7, 'ana_demo', 'pendiente', 30)) as t (n, autor, estado, dias);

-- Borrar: el autor, solo sus pendientes.
select pg_temp.entrar('ana_demo');
select pg_temp.igual('autora no borra su verificado', pg_temp.filas($$delete from public.price_alerts where id::text like '%2'$$), 0);
select pg_temp.igual('autora no borra el de otra persona', pg_temp.filas($$delete from public.price_alerts where id::text like '%3'$$), 0);
select pg_temp.igual('autora borra su pendiente', pg_temp.filas($$delete from public.price_alerts where id::text like '%1'$$), 1);
select pg_temp.igual('autora borra su pendiente vencido', pg_temp.filas($$delete from public.price_alerts where id::text like '%7'$$), 1);
select pg_temp.igual('autora no se verifica a si misma', pg_temp.filas($$update public.price_alerts set status = 'verificado' where reporter_id = 'ana_demo'$$), 0);

-- Verificar: solo inspectores y solo hasta 16 días.
select pg_temp.entrar('ines_demo');
select pg_temp.igual('inspectora no verifica con 17 dias', pg_temp.filas($$update public.price_alerts set status = 'verificado' where id::text like '%4'$$), 0);
select pg_temp.igual('ni cambiando la fecha a la vez', pg_temp.filas($$update public.price_alerts set status = 'verificado', created_at = now() where id::text like '%4'$$), 0);
select pg_temp.igual('inspectora verifica con 15 dias', pg_temp.filas($$update public.price_alerts set status = 'verificado' where id::text like '%5'$$), 1);
select pg_temp.igual('queda el sello de quien verifica', (select verified_by from public.price_alerts where id::text like '%5'), 'ines_demo');
select pg_temp.igual('inspectora retira un verificado antiguo', pg_temp.filas($$update public.price_alerts set status = 'pendiente' where id::text like '%6'$$), 1);
select pg_temp.igual('que ya no se puede volver a verificar', pg_temp.filas($$update public.price_alerts set status = 'verificado' where id::text like '%6'$$), 0);
select pg_temp.igual('inspectora borra un verificado', pg_temp.filas($$delete from public.price_alerts where id::text like '%2'$$), 1);

-- Guardar con el id que pone la app (sin migración): repetir el envío se rechaza y no crea otra fila.
create function pg_temp.guardar(clave uuid) returns text language plpgsql as $$
begin
  insert into public.scans (id, product_a, product_b, unit, winner, savings_percent) values (clave, '{}', '{}', 'g', 'A', 10);
  return 'guardado';
exception when unique_violation then return sqlstate;
end $$;
select pg_temp.entrar('ana_demo');
select pg_temp.igual('guarda con su id', pg_temp.guardar('00000000-0000-4000-8000-000000000001'), 'guardado');
select pg_temp.igual('repetir el envio se rechaza', pg_temp.guardar('00000000-0000-4000-8000-000000000001'), '23505');
select pg_temp.igual('otro id con los mismos datos es otra', pg_temp.guardar('00000000-0000-4000-8000-000000000002'), 'guardado');
select pg_temp.igual('quedan dos y puede leerlas', (select count(*)::int from public.scans), 2);
select pg_temp.entrar('beto_demo');
select pg_temp.igual('otra persona no puede usar ese id', pg_temp.guardar('00000000-0000-4000-8000-000000000001'), '23505');
select pg_temp.igual('ni ver de quien es', (select count(*)::int from public.scans), 0);

-- La app escribe el autor: si la sesión cambió a mitad del envío, la base lo rechaza en vez de dárselo a otra cuenta.
create function pg_temp.guardar_de(autor text) returns text language plpgsql as $$
begin
  insert into public.scans (user_id, product_a, product_b, unit, winner, savings_percent) values (autor, '{}', '{}', 'g', 'A', 10);
  insert into public.price_alerts (reporter_id, product_name, category, alert_type, description)
    values (autor, 'Cafe ficticio', 'despensa', 'oferta_falsa', 'Reporte ficticio de prueba');
  return 'guardado';
exception when insufficient_privilege then return sqlstate;
end $$;
select pg_temp.igual('beto no guarda a nombre de ana', pg_temp.guardar_de('ana_demo'), '42501');
select pg_temp.igual('beto guarda a su nombre', pg_temp.guardar_de('beto_demo'), 'guardado');

-- Cupo: consultar no gasta y cada persona ve solo el suyo.
select pg_temp.entrar('ana_demo');
select pg_temp.igual('cupo sin usar', public.estado_cuota_gemini(), '{"usadas":0,"restantes":30,"limite":30}'::jsonb);
select pg_temp.igual('consultar no gasta', public.estado_cuota_gemini(), '{"usadas":0,"restantes":30,"limite":30}'::jsonb);
select pg_temp.igual('consumir si gasta', public.consume_gemini_quota(), true);
select pg_temp.igual('cupo tras una lectura', public.estado_cuota_gemini(), '{"usadas":1,"restantes":29,"limite":30}'::jsonb);
select pg_temp.igual('no se puede pedir mas de 30', public.estado_cuota_gemini(500) ->> 'limite', '30');
select pg_temp.entrar('beto_demo');
select pg_temp.igual('el cupo es por persona', public.estado_cuota_gemini() ->> 'usadas', '0');

reset role;
insert into public.gemini_usage (user_id, used_at) select 'beto_demo', now() - interval '61 minutes' from generate_series(1, 5);
insert into public.gemini_usage (user_id) select 'beto_demo' from generate_series(1, 30);
select pg_temp.entrar('beto_demo');
select pg_temp.igual('lo de hace mas de una hora no cuenta', public.estado_cuota_gemini(), '{"usadas":30,"restantes":0,"limite":30}'::jsonb);
select pg_temp.igual('coincide con el limite real', public.consume_gemini_quota(), false);

reset role;
select pg_temp.igual('anon no consulta cupos', has_function_privilege('anon', 'public.estado_cuota_gemini(integer)', 'execute'), false);
select pg_temp.igual('sesion iniciada si', has_function_privilege('authenticated', 'public.estado_cuota_gemini(integer)', 'execute'), true);
rollback;
