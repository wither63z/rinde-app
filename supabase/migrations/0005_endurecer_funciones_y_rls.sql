-- 0005 · Correcciones de los avisos de Supabase (Security/Performance Advisor) tras aplicar 0001–0004.
-- 1) Las funciones de trigger no deben poder llamarse por /rest/v1/rpc.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.stamp_alert_verification() from public, anon, authenticated;
-- is_inspector() la usan las políticas de usuarios autenticados; anon no la necesita.
revoke execute on function public.is_inspector() from public, anon;
grant execute on function public.is_inspector() to authenticated;
-- consume_gemini_quota() queda para authenticated a propósito (la llama el Worker con el JWT).

-- 2) auth.uid() evaluado una vez por consulta, no por fila.
alter policy "perfil: leer el propio o ser inspector" on public.profiles
  using (id = (select auth.uid()) or public.is_inspector());
alter policy "perfil: editar el propio" on public.profiles
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
alter policy "scans: leer propios" on public.scans using (user_id = (select auth.uid()));
alter policy "scans: crear propios" on public.scans with check (user_id = (select auth.uid()));
alter policy "scans: borrar propios" on public.scans using (user_id = (select auth.uid()));
alter policy "alertas: ver propias o ser inspector" on public.price_alerts
  using (reporter_id = (select auth.uid()) or public.is_inspector());
alter policy "alertas: reportar" on public.price_alerts
  with check (reporter_id = (select auth.uid()) and status = 'pendiente' and verified_by is null and verified_at is null);

-- 3) Índices para las claves foráneas de alertas.
create index if not exists price_alerts_reporter_idx on public.price_alerts (reporter_id);
create index if not exists price_alerts_verified_by_idx on public.price_alerts (verified_by);
