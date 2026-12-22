-- 0010 · Cierre de v2: borrar un reporte propio pendiente, no verificar vencidos y consultar el cupo de IA.
-- Idempotente: se puede ejecutar más de una vez. No cambia tablas ni datos.

-- 1) El autor retira su reporte mientras nadie lo haya verificado.
-- «alertas: inspector borra» (0008) sigue igual: un verificado solo lo borra un inspector.
drop policy if exists "alertas: autor borra pendiente" on public.price_alerts;
create policy "alertas: autor borra pendiente" on public.price_alerts for delete to authenticated
  using (reporter_id = (select public.usuario_actual()) and status = 'pendiente');

-- 2) Un pendiente de más de 16 días no se puede verificar.
-- La condición va en USING (fila guardada), no en WITH CHECK (fila nueva): así no se esquiva
-- enviando un created_at reciente en la misma petición. Un verificado antiguo sí se puede corregir o devolver a pendiente.
drop policy if exists "alertas: inspector actualiza" on public.price_alerts;
create policy "alertas: inspector actualiza" on public.price_alerts for update to authenticated
  using (
    (select public.is_inspector())
    and (status = 'verificado' or created_at >= now() - interval '16 days')
  )
  with check ((select public.is_inspector()));

-- 3) Cupo de IA de la última hora, sin consumirlo. Mismo límite y ventana que consume_gemini_quota (0007).
-- Entrada: máximo por hora (1 a 30) · Salida: { usadas, restantes, limite }, o null sin sesión.
create or replace function public.estado_cuota_gemini(max_per_hour integer default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid    text := public.usuario_actual();
  tope   integer := least(greatest(coalesce(max_per_hour, 30), 1), 30);
  usadas integer;
begin
  if uid is null then return null; end if;
  select count(*) into usadas from public.gemini_usage
    where user_id = uid and used_at > now() - interval '1 hour';
  return jsonb_build_object('usadas', usadas, 'restantes', greatest(tope - usadas, 0), 'limite', tope);
end;
$$;
revoke execute on function public.estado_cuota_gemini(integer) from public, anon;
grant execute on function public.estado_cuota_gemini(integer) to authenticated;
