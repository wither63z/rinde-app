-- 0008 · RLS, permisos mínimos y Storage para los ids de Clerk (complementa 0007).
alter table public.profiles enable row level security;
alter table public.scans enable row level security;
alter table public.price_alerts enable row level security;
alter table public.gemini_usage enable row level security;

create policy "perfil: leer el propio o ser inspector" on public.profiles for select to authenticated
  using (id = (select public.usuario_actual()) or (select public.is_inspector()));
create policy "perfil: crear el propio como usuario" on public.profiles for insert to authenticated
  with check (id = (select public.usuario_actual()) and role = 'usuario');
create policy "perfil: editar el propio" on public.profiles for update to authenticated
  using (id = (select public.usuario_actual())) with check (id = (select public.usuario_actual()));

create policy "scans: leer propios" on public.scans for select to authenticated
  using (user_id = (select public.usuario_actual()));
create policy "scans: crear propios" on public.scans for insert to authenticated
  with check (user_id = (select public.usuario_actual()));
create policy "scans: borrar propios" on public.scans for delete to authenticated
  using (user_id = (select public.usuario_actual()));

create policy "alertas: ver verificadas" on public.price_alerts for select to anon
  using (status = 'verificado');
create policy "alertas: ver verificadas, propias o ser inspector" on public.price_alerts for select to authenticated
  using (status = 'verificado' or reporter_id = (select public.usuario_actual()) or (select public.is_inspector()));
create policy "alertas: reportar" on public.price_alerts for insert to authenticated
  with check (reporter_id = (select public.usuario_actual()) and status = 'pendiente' and verified_by is null and verified_at is null);
create policy "alertas: inspector actualiza" on public.price_alerts for update to authenticated
  using ((select public.is_inspector())) with check ((select public.is_inspector()));
create policy "alertas: inspector borra" on public.price_alerts for delete to authenticated
  using ((select public.is_inspector()));

-- Permisos mínimos (sin TRUNCATE ni permisos por defecto; ver 0006).
revoke all on public.profiles, public.scans, public.price_alerts, public.gemini_usage from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, display_name) on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, delete on public.scans to authenticated;
grant select on public.price_alerts to anon;
grant select, insert, update, delete on public.price_alerts to authenticated;

revoke execute on function public.stamp_alert_verification() from public, anon, authenticated;
revoke execute on function public.is_inspector() from public, anon;
grant execute on function public.is_inspector() to authenticated;
revoke execute on function public.consume_gemini_quota(integer) from public, anon;
grant execute on function public.consume_gemini_quota(integer) to authenticated;
revoke execute on function public.usuario_actual() from public, anon;
grant execute on function public.usuario_actual() to authenticated;

-- Storage: fotos en <id de Clerk>/<archivo> (bucket privado creado en 0001).
create policy "fotos: subir en carpeta propia" on storage.objects for insert to authenticated
  with check (bucket_id = 'label-photos' and (storage.foldername(name))[1] = (select public.usuario_actual()));
create policy "fotos: ver propias o ser inspector" on storage.objects for select to authenticated
  using (bucket_id = 'label-photos' and ((storage.foldername(name))[1] = (select public.usuario_actual()) or (select public.is_inspector())));
create policy "fotos: borrar propias" on storage.objects for delete to authenticated
  using (bucket_id = 'label-photos' and (storage.foldername(name))[1] = (select public.usuario_actual()));
