# Ciclo de alertas del Radar: qué se comprobó (15/12/2026)

Guía: `docs/piloto-radar.md`. **Base local: no disponible** (sin Docker, `supabase start` no corre). Todo lo de abajo es en mock o leyendo el SQL; nada contra una base real.

| Punto | Cómo | Resultado |
| --- | --- | --- |
| Antigüedad en la tarjeta | Código + prueba | **Corregido.** Contaba desde `verified_at`: un precio de hace 30 días verificado hoy decía «Hoy». Ahora cuenta desde `created_at`. |
| Top de la semana | `src/lib/radar.test.ts` | **Corregido.** Mismo fallo; un reporte viejo verificado hoy ya no entra. |
| Verificar un reporte vencido (> 15 días) | `src/services/repositorio.test.ts` (mock) | **Corregido en el cliente.** Mock lo rechaza; Supabase filtra `created_at >= límite` en el update; la tarjeta dice «Vencido: ya no se puede verificar». |
| Modificar o borrar sin rol | Lectura de `0008_clerk_rls_permisos.sql` | Update y delete solo con `is_inspector()`; insert fuerza `pendiente` sin `verified_*`; anon solo ve verificadas. **No ejecutado** contra una base. |
| Moderación en mock | `SavingsRadar.tsx` | El botón solo aparece con `isInspector` o el modo demo del mock; el mock no comprueba rol (el rol real lo hace RLS). |
| Duplicados | Lectura del código | **No existe.** Dos reportes iguales se muestran dos veces. |
| Reportes equivocados («Ya no es así») | Lectura del código | **No existe.** |

## Bloqueos (otro responsable o contrato)

1. **Bloquear en el servidor la verificación de vencidos**: hoy solo lo frena el cliente. Requiere una migración SQL (policy o trigger) → contrato; Supabase es de María.
2. **Duplicados y «Ya no es así»**: necesitan columnas o tabla nuevas (contador, marcas por usuario) → contrato SQL y tipos.
3. **Probar RLS de verdad**: requiere Docker para `supabase start`, o una rama de Supabase autorizada.
