-- 0006 · Permisos mínimos de la API.
-- Supabase concede por defecto ALL (incluido TRUNCATE, que se salta RLS) a anon y authenticated
-- en las tablas nuevas de public. Se retira todo y se vuelve a conceder solo lo que la app usa.
revoke all on public.profiles, public.scans, public.price_alerts from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, delete on public.scans to authenticated;
grant select on public.price_alerts to anon;
grant select, insert, update, delete on public.price_alerts to authenticated;

-- Las tablas futuras de public no heredan permisos automáticos: cada migración los declara.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated, public;
