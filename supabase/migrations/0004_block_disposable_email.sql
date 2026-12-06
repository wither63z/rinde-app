-- 0004 · Auth Hook "before user created": rechaza registros con correos temporales.
-- Activación manual (no se hace por SQL): Dashboard → Authentication → Hooks →
--   Before User Created → Postgres → public.hook_block_disposable_email.
-- La lista se amplía con: insert into public.blocked_email_domains (domain) values ('...');

create table if not exists public.blocked_email_domains (
  domain     text primary key check (domain = lower(domain) and domain <> ''),
  created_at timestamptz not null default now()
);

alter table public.blocked_email_domains enable row level security;
revoke all on public.blocked_email_domains from anon, authenticated, public;

insert into public.blocked_email_domains (domain) values
  ('mailinator.com'), ('guerrillamail.com'), ('guerrillamail.net'), ('sharklasers.com'),
  ('10minutemail.com'), ('temp-mail.org'), ('tempmail.com'), ('yopmail.com'),
  ('trashmail.com'), ('getnada.com'), ('dispostable.com'), ('maildrop.cc'),
  ('throwawaymail.com'), ('fakeinbox.com'), ('mohmal.com'), ('emailondeck.com')
on conflict (domain) do nothing;

/**
 * Entrada: evento de Supabase Auth con user.email
 * Proceso: extrae el dominio (y sus dominios padre, p. ej. a.mailinator.com) y lo busca en la lista
 * Salida: {} para permitir, o { error: { http_code: 403, message } } para rechazar
 */
create or replace function public.hook_block_disposable_email(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  dominio text := lower(split_part(coalesce(event -> 'user' ->> 'email', ''), '@', 2));
begin
  if dominio = '' then
    return '{}'::jsonb; -- registro sin correo (p. ej. teléfono): no aplica
  end if;

  if exists (
    select 1 from public.blocked_email_domains b
    where dominio = b.domain or dominio like '%.' || b.domain
  ) then
    return jsonb_build_object('error', jsonb_build_object(
      'http_code', 403,
      'message', 'Usa un correo permanente para crear tu cuenta en Rinde.'
    ));
  end if;

  return '{}'::jsonb;
end;
$$;

-- Solo Supabase Auth puede ejecutar el hook y leer la lista.
grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_block_disposable_email(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_block_disposable_email(jsonb) from authenticated, anon, public;
grant select on public.blocked_email_domains to supabase_auth_admin;
create policy "auth admin lee dominios bloqueados" on public.blocked_email_domains
  as permissive for select to supabase_auth_admin using (true);
