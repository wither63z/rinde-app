# Piloto del Radar en varias ciudades

Borrador para decidir antes de abrir el Radar fuera de una sola ciudad. Nada de esto está implementado salvo lo marcado como «hoy».

## Qué ve la persona

| Tipo | Etiqueta | Origen |
| --- | --- | --- |
| Reporte | «Reporte de la comunidad» (+ «sin verificar») | Otra persona, en `price_alerts` |
| Noticia | «Noticia con fuente» | Worker /boletin; solo notas cuya URL salió en la búsqueda y de menos de 30 días (hoy) |
| Consejo | «Consejo» | Texto local escrito a mano; aparece si el Worker falla o no hay red (hoy) |

## Ciudad y tienda

- Cada reporte guarda ciudad y tienda elegidas de una lista corta, no texto libre.
- El filtro por defecto muestra la ciudad de la persona; «Todas» es opcional.

## Vigencia del precio

- Un reporte vale 7 días; desde el día 5 dice «puede haber cambiado».
- Pasado el plazo sale del muro y queda solo en el historial (hoy ya se marca «vencido»).

## Duplicados

- Mismo producto, tienda y tipo en 48 h = un solo reporte con contador «lo confirmaron N personas».
- Se compara por nombre normalizado y tienda; si hay duda, se muestran juntos.

## Reportes equivocados

- Botón «Ya no es así» en cada tarjeta; con 2 marcas de personas distintas se oculta.
- Quien reportó puede borrar su reporte en cualquier momento.

## Moderación

- El rol `inspector` (solo desde el dashboard) verifica o retira reportes; nunca la IA sola.
- Sin fotos ni nombres de personas en reportes; la tienda sí puede nombrarse.
- Métrica del piloto: reportes por ciudad, % retirados, tiempo hasta verificar.

## Siguiente paso

Probar con 2 ciudades y 10 personas cada una durante 2 semanas, con datos en Supabase real y RLS comprobado.
