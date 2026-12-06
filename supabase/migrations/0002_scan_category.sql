-- Rinde — categoría en scans para el Ranking de Ahorro por categoría del Radar.
-- Idempotente: se puede correr sobre una base con 0001 ya aplicada.

alter table public.scans
  add column if not exists category text not null default 'otro'
  check (category in ('limpieza', 'despensa', 'ferreteria', 'cuidado_personal', 'otro'));

create index if not exists scans_category_idx on public.scans (category);
