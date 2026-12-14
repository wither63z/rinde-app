-- Radar comunitario: además de oferta engañosa y reduflación, se aceptan
-- ofertas reales y cobros irregulares. La verificación por inspector y la RLS no cambian.
alter table public.price_alerts drop constraint if exists price_alerts_alert_type_check;
alter table public.price_alerts
  add constraint price_alerts_alert_type_check
  check (alert_type in ('oferta_real', 'oferta_falsa', 'reduflacion', 'cobro_irregular'));
