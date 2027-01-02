# Rinde frente a otras apps de compras: lo que dicen las reseñas públicas

Revisión del 24/12/2026. **Las reseñas son opiniones sueltas, no estadísticas:** no dicen cuántas personas tienen cada problema ni representan a quien no escribe. Aquí solo se buscan problemas que se repiten entre apps y que Rinde debería evitar. No se copia ninguna interfaz.

## Método

- Fuente: la primera página de reseñas de Google Play, en el orden «más relevantes» de la tienda, leída el 24/12/2026. Hasta 40 reseñas por app; de Supermercados Aki había 29.
- Apps de Ecuador (tienda de Ecuador, en español): Supermaxi, Mi Comisariato, Tipti y Supermercados Aki.
- Listas de compras (tienda de Ecuador): Listonic y Bring!.
- Calculadora de precio por unidad (tienda de EE. UU., en inglés): Unit Price Calculator, de Six By Nine Apps. Otra calculadora tenía solo 2 reseñas y se descartó.
- Las reseñas se resumen con palabras propias, sin nombres de quien las escribió. Al lado va la app y el mes de la reseña.
- Además se miró cómo se usa cada app solo por lo que describen las reseñas y la ficha de la tienda. No se instaló ninguna.

## Problemas que se repiten

| Problema | Ejemplos (app, mes) | Qué hace hoy Rinde | Riesgo o oportunidad |
| --- | --- | --- | --- |
| **No se ve el precio final**: solo el porcentaje de descuento o ningún precio | Supermaxi (2020-10, 2021-08, 2022-10); Mi Comisariato (2020-06) | El resultado dice cuánto pagas en total y cuánto por kg, litro o uso | Fortaleza. Mantener «Pagas $X» visible siempre |
| **El precio de la percha o la promoción no coincide con lo cobrado en caja** | Supermaxi (2021-05, 2021-06); Tipti (2026-08, 2026-09) | Los términos piden confirmar en caja; la lista avisa si en caja pagas más | Oportunidad para los reportes de cobros en el Radar («Engaños y cobros»), que ya existen. No prometer precios exactos |
| **La lista de compras es un bloc de notas** sin precios ni total | Mi Comisariato (2019-08, 2020-03, 2021-11); Supermaxi (2019-09, 2022-08) | La lista suma, tiene presupuesto y dice cuánto falta | Fortaleza |
| **Hay que registrarse para todo**, y el registro o la recuperación de clave fallan | Aki (2025-10 a 2026-12, muchas); Mi Comisariato (2026-08, 2026-10, 2026-12); Supermaxi (2026-10) | Comparar a mano, la lista y el historial funcionan sin cuenta | Fortaleza clave. Riesgo: la lectura con fotos y Rindi con IA piden cuenta de Clerk; si ese ingreso falla, el error debe decir que se puede seguir a mano |
| **Se cuelga o da «error» sin explicar** tras una actualización | Supermaxi (2026-12, varias); Mi Comisariato (2024-06, 2026-05) | Cada bloque falla por separado y los errores dicen qué hacer | Riesgo en la actualización de la APK por la firma (ver PR #68). Probar en teléfono antes de publicar |
| **Muestra datos de otra persona** | Mi Comisariato (2026-03, 2026-05) | Las colas y el historial se separan por cuenta (PR #55 y #65 ya integrados) | Falta comprobarlo con Clerk y Supabase reales y en un teléfono |
| **Búsqueda que exige el nombre exacto** | Supermaxi (2023-02, 2024-11) | El buscador del Radar admite errores de escritura | Fortaleza |
| **Unidades mezcladas** (onzas y libras) que obligan a convertir | Unit Price Calculator (varias reseñas en inglés) | Convierte libras, onzas y kilos | Oportunidad de presentación: mostrar el resultado por kg o litro, no solo por 100 g, en compras grandes |
| **Se perdió lo guardado** al tocar Guardar | Unit Price Calculator (2023-11) | Confirma «Comparación guardada» y protege lo pendiente al borrar datos | Probar en teléfono el cierre forzado (fila A10 del PR #68) |
| **No entendí cómo funciona hasta ver un ejemplo** | Unit Price Calculator (reseña positiva) | Bienvenida de 3 pasos y plantillas sin ejemplos cargados | Observar en el piloto si hace falta un ejemplo |
| **Publicidad, IA o avisos que nadie pidió** | Listonic (2026-08); Tipti (2026-08, 2026-10) | Sin publicidad. Rindi con IA es opcional | Mantener la IA opcional y no insistir |
| **No hay a quién escribir** cuando algo falla | Mi Comisariato (2019-06); Tipti (2026-12, varias) | No hay contacto en la app | Bloqueo de publicación: ver [checklist](checklist-prepublicacion.md) |
| **Iconos que se entienden sin leer** (comentario positivo) | Bring! (reseña de 4 estrellas) | Iconos siempre con texto | Oportunidad para personas que leen con dificultad; probar en el piloto |

## Lo que valoran en las listas y calculadoras

Compartir la lista con la pareja (Listonic, Bring!), ver el total antes que la lista (Listonic), guardar comparaciones para revisarlas luego (Unit Price Calculator) y que funcione sin conexión. Rinde ya cubre el total, el guardado y el uso sin conexión. Compartir la lista entre teléfonos sería una función nueva y queda fuera de v2.

## Qué no dicen estas reseñas

- No dicen si la gente compara precios por unidad en la tienda: eso solo lo puede mostrar el piloto.
- No dicen cuántas personas de Ecuador tienen cada problema. Las calificaciones de la tienda (por ejemplo, Mi Comisariato 2,3 y Tipti 2,4 en la tienda de Ecuador el 24/12/2026) mezclan años y versiones distintas.
- No dicen nada de Rinde: ninguna persona de estas reseñas usó Rinde.

## Para el piloto

Añadir a la conversación final del [piloto de 10 minutos](piloto-10min.md), si William está de acuerdo: «¿Qué app usa hoy para comparar o hacer la lista?» y «¿Le ha pasado que en caja le cobraron distinto?». Son preguntas abiertas; no se cuentan como porcentajes.
