# Ciclo de alertas del Radar: qué se comprobó (15/12/2026)

Guía: `docs/piloto-radar.md`. **Base local: no disponible** (sin Docker, `supabase start` no corre). Todo lo de abajo es en mock o leyendo el SQL; nada contra una base real.

| Punto | Cómo | Resultado |
| --- | --- | --- |
| Antigüedad en la tarjeta | Código + prueba | **Corregido.** Contaba desde `verified_at`: un precio de hace 30 días verificado hoy decía «Hoy». Ahora cuenta desde `created_at`. |
| Top de la semana | `src/lib/radar.test.ts` | **Corregido.** Mismo fallo; un reporte viejo verificado hoy ya no entra. |
| Verificar un reporte vencido (> 15 días) | `src/services/repositorio.test.ts` (mock) | **Corregido en el cliente.** Mock lo rechaza; Supabase filtra `created_at >= límite` en el update; la tarjeta dice «Vencido: ya no se puede verificar». |
| Modificar o borrar sin rol | Lectura de `0008_clerk_rls_permisos.sql` | Update y delete solo con `is_inspector()`; insert fuerza `pendiente` sin `verified_*`; anon solo ve verificadas. Comprobado el 21/12 en PostgreSQL local con `supabase/pruebas/ejecutar.sh`; no en la base real. |
| Moderación en mock | `SavingsRadar.tsx` | El botón solo aparece con `isInspector` o el modo demo del mock; el mock no comprueba rol (el rol real lo hace RLS). |
| Duplicados | `src/lib/deduplicarAlertas.test.ts` | **Resuelto en v2, en el dispositivo:** una sola tarjeta «Confirmado por N personas». |
| Reportes equivocados («Ya no es así») | `tests/e2e/radar-duplicado.spec.ts` | **Resuelto en v2, en el dispositivo:** oculta la alerta solo para quien la descarta. |
| Retirar un reporte propio pendiente | `eliminarAlertaPropia.test.ts` y SQL local | **Nuevo** en `0010` y en el repositorio. Falta el botón. |

## Bloqueos (al 21/12/2026)

1. **Verificar vencidos en el servidor:** resuelto en `0010` (la política de update rechaza pendientes de más de 16 días). **Falta aplicar `0010` en la base real**; hasta entonces solo lo frena el cliente.
2. **«Ya no es así» compartido entre personas:** necesita una tabla o contador nuevo → contrato SQL y tipos.
3. **Probar RLS:** resuelto en local sin Docker con `supabase/pruebas/ejecutar.sh`. Falta repetirlo en una rama de Supabase autorizada.
