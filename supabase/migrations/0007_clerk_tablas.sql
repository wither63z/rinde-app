-- 0007 · Clerk como proveedor de identidad (Supabase «third-party auth»).
-- El usuario es el `sub` del token de Clerk (texto, p. ej. user_2abc…), no un uuid de auth.users.
-- Se recrean las tablas (la base estaba vacía al aplicar esta migración). RLS, permisos y Storage en 0008.

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.hook_block_disposable_email(jsonb);
drop table if exists public.blocked_email_domains;
drop policy if exists "fotos: subir en carpeta propia" on storage.objects;
drop policy if exists "fotos: ver propias o ser inspector" on storage.objects;
drop policy if exists "fotos: borrar propias" on storage.objects;
drop table if exists public.gemini_usage, public.scans, public.price_alerts, public.profiles cascade;
drop function if exists public.is_inspector();
drop function if exists public.stamp_alert_verification();
drop function if exists public.consume_gemini_quota(integer);

-- Id del usuario de la petición (null si no hay sesión). Lo usan las políticas y el Worker.
create function public.usuario_actual()
returns text language sql stable set search_path = '' as $$
  select nullif(auth.jwt() ->> 'sub', '')
$$;

create table public.profiles (
  id           text primary key default public.usuario_actual() check (char_length(id) between 1 and 64),
  display_name text check (char_length(display_name) <= 80),
  role         text not null default 'usuario' check (role in ('usuario', 'inspector')),
  created_at   timestamptz not null default now()
);

create function public.is_inspector()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = public.usuario_actual() and role = 'inspector');
$$;

create table public.scans (
  id              uuid primary key default gen_random_uuid(),
  user_id         text not null default public.usuario_actual() references public.profiles (id) on delete cascade,
  product_a       jsonb not null,
  product_b       jsonb not null,
  unit            text not null check (unit in ('g', 'ml', 'unidades', 'usos')),
  winner          text not null check (winner in ('A', 'B', 'empate')),
  savings_percent numeric(6, 2) not null check (savings_percent between 0 and 100),
  source          text not null default 'manual' check (source in ('manual', 'ia', 'offline')),
  category        text not null default 'otro' check (category in ('limpieza', 'despensa', 'ferreteria', 'cuidado_personal', 'otro')),
  photo_paths     text[] not null default '{}',
  created_at      timestamptz not null default now()
);
create index scans_user_created_idx on public.scans (user_id, created_at desc);
create index scans_category_idx on public.scans (category);

create table public.price_alerts (
  id                uuid primary key default gen_random_uuid(),
  reporter_id       text not null default public.usuario_actual() references public.profiles (id) on delete cascade,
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
  verified_by       text references public.profiles (id),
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
create index price_alerts_reporter_idx on public.price_alerts (reporter_id);
create index price_alerts_verified_by_idx on public.price_alerts (verified_by);

-- Al verificar, sellar quién y cuándo (no confiar en el cliente).
create function public.stamp_alert_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'verificado' and old.status is distinct from 'verificado' then
    new.verified_by := public.usuario_actual();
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

-- Cupo de lecturas con Gemini (lo consume el Worker con el token del usuario).
create table public.gemini_usage (
  id      bigint generated always as identity primary key,
  user_id text not null,
  used_at timestamptz not null default now()
);
create index gemini_usage_user_time_idx on public.gemini_usage (user_id, used_at desc);

create function public.consume_gemini_quota(max_per_hour integer default 30)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  uid  text := public.usuario_actual();
  used integer;
begin
  if uid is null then return false; end if;
  max_per_hour := least(greatest(coalesce(max_per_hour, 30), 1), 30);
  perform pg_advisory_xact_lock(hashtextextended(uid, 0));
  delete from public.gemini_usage where user_id = uid and used_at < now() - interval '1 day';
  select count(*) into used from public.gemini_usage where user_id = uid and used_at > now() - interval '1 hour';
  if used >= max_per_hour then return false; end if;
  insert into public.gemini_usage (user_id) values (uid);
  return true;
end;
$$;
