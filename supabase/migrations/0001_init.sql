-- Rinde — esquema inicial (Supabase / PostgreSQL)
-- Ejecutar en el SQL Editor de Supabase o con `supabase db push`.
-- Mantener sincronizado con src/schemas/rinde.schemas.ts.

-- 1. Perfiles y roles
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  role         text not null default 'usuario' check (role in ('usuario', 'inspector')),
  created_at   timestamptz not null default now()
);

-- Crea el perfil al registrarse.
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario actual es inspector? (security definer evita recursión de RLS)
create function public.is_inspector()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'inspector'
  );
$$;
alter table public.profiles enable row level security;
create policy "perfil: leer el propio o ser inspector" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_inspector());
create policy "perfil: editar el propio" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Nadie se auto-asciende: el rol solo se cambia desde el dashboard / service_role.
revoke update on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

-- 2. Comparaciones guardadas
create table public.scans (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  product_a       jsonb not null,  -- ProductInput (+ campos IA opcionales)
  product_b       jsonb not null,
  unit            text not null check (unit in ('g', 'ml', 'unidades', 'usos')),
  winner          text not null check (winner in ('A', 'B', 'empate')),
  savings_percent numeric(6, 2) not null check (savings_percent between 0 and 100),
  source          text not null default 'manual' check (source in ('manual', 'ia', 'offline')),
  photo_paths     text[] not null default '{}',
  created_at      timestamptz not null default now()
);
create index scans_user_created_idx on public.scans (user_id, created_at desc);
alter table public.scans enable row level security;
create policy "scans: leer propios" on public.scans for select to authenticated
  using (user_id = auth.uid());
create policy "scans: crear propios" on public.scans for insert to authenticated
  with check (user_id = auth.uid());
create policy "scans: borrar propios" on public.scans for delete to authenticated
  using (user_id = auth.uid());

-- 3. Alertas comunitarias (oferta falsa / reduflación)
create table public.price_alerts (
  id                uuid primary key default gen_random_uuid(),
  reporter_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  product_name      text not null check (char_length(product_name) between 1 and 120),
  store_name        text check (char_length(store_name) <= 120),
  category          text not null check (category in ('limpieza', 'despensa', 'ferreteria', 'cuidado_personal', 'otro')),
  alert_type        text not null check (alert_type in ('oferta_falsa', 'reduflacion')),
  description       text not null check (char_length(description) between 10 and 1000),
  price             numeric(12, 2) check (price > 0),
  previous_quantity numeric(12, 3) check (previous_quantity > 0),
  current_quantity  numeric(12, 3) check (current_quantity > 0),
  unit              text check (unit in ('g', 'ml', 'unidades', 'usos')),
  photo_path        text,
  status            text not null default 'pendiente' check (status in ('pendiente', 'verificado')),
  verified_by       uuid references public.profiles (id),
  verified_at       timestamptz,
  created_at        timestamptz not null default now(),
  constraint reduflacion_coherente check (
    alert_type <> 'reduflacion'
    or (previous_quantity is not null and current_quantity is not null and unit is not null
        and current_quantity < previous_quantity)
  )
);
create index price_alerts_status_created_idx on public.price_alerts (status, created_at desc);
create index price_alerts_category_idx on public.price_alerts (category);
alter table public.price_alerts enable row level security;

-- Radar público: cualquiera ve las alertas verificadas.
create policy "alertas: ver verificadas" on public.price_alerts for select to anon, authenticated
  using (status = 'verificado');

-- El autor ve sus propias alertas pendientes; el inspector ve todas.
create policy "alertas: ver propias o ser inspector" on public.price_alerts for select to authenticated
  using (reporter_id = auth.uid() or public.is_inspector());

-- Cualquier usuario autenticado reporta, siempre como pendiente y a su nombre.
create policy "alertas: reportar" on public.price_alerts for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'pendiente'
    and verified_by is null
    and verified_at is null
  );

-- Solo inspectores verifican / editan / borran.
create policy "alertas: inspector actualiza" on public.price_alerts for update to authenticated
  using (public.is_inspector()) with check (public.is_inspector());
create policy "alertas: inspector borra" on public.price_alerts for delete to authenticated
  using (public.is_inspector());

-- Al verificar, sellar quién y cuándo (no confiar en el cliente).
create function public.stamp_alert_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'verificado' and old.status is distinct from 'verificado' then
    new.verified_by := auth.uid();
    new.verified_at := now();
  elsif new.status = 'pendiente' then
    new.verified_by := null;
    new.verified_at := null;
  end if;
  return new;
end;
$$;
create trigger price_alerts_stamp_verification before update on public.price_alerts
  for each row execute function public.stamp_alert_verification();

-- 3b. Permisos explícitos de API (Supabase puede crear tablas sin
--     "Grant API access"; RLS sigue filtrando las filas)
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, delete on public.scans to authenticated;
grant select on public.price_alerts to anon;
grant select, insert, update, delete on public.price_alerts to authenticated;
grant execute on function public.is_inspector() to authenticated;

-- 4. Storage: fotos de etiquetas (bucket privado)
--    Ruta obligatoria: <user_id>/<archivo>
insert into storage.buckets (id, name, public) values ('label-photos', 'label-photos', false)
on conflict (id) do nothing;
create policy "fotos: subir en carpeta propia" on storage.objects for insert to authenticated
  with check (bucket_id = 'label-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: ver propias o ser inspector" on storage.objects for select to authenticated
  using (bucket_id = 'label-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_inspector()));
create policy "fotos: borrar propias" on storage.objects for delete to authenticated
  using (bucket_id = 'label-photos' and (storage.foldername(name))[1] = auth.uid()::text);
