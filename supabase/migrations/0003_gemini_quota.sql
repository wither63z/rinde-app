-- Rinde — cupo de lecturas con Gemini por usuario (lo consume el Worker con el JWT del usuario).
-- La tabla no tiene políticas: solo se toca mediante la función security definer.

create table if not exists public.gemini_usage (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  used_at timestamptz not null default now()
);
create index if not exists gemini_usage_user_time_idx on public.gemini_usage (user_id, used_at desc);

alter table public.gemini_usage enable row level security;
revoke all on public.gemini_usage from anon, authenticated;

-- Devuelve true y registra el uso si el usuario tiene cupo en la última hora; false si no.
create or replace function public.consume_gemini_quota(max_per_hour integer default 30)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid  uuid := auth.uid();
  used integer;
begin
  if uid is null then
    return false;
  end if;
  -- No dejar que el cliente pida un cupo mayor al permitido.
  max_per_hour := least(greatest(coalesce(max_per_hour, 30), 1), 30);

  -- Serializa por usuario para que dos peticiones simultáneas no superen el cupo.
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));

  delete from public.gemini_usage where user_id = uid and used_at < now() - interval '1 day';

  select count(*) into used
  from public.gemini_usage
  where user_id = uid and used_at > now() - interval '1 hour';

  if used >= max_per_hour then
    return false;
  end if;

  insert into public.gemini_usage (user_id) values (uid);
  return true;
end;
$$;

revoke execute on function public.consume_gemini_quota(integer) from public, anon;
grant execute on function public.consume_gemini_quota(integer) to authenticated;
