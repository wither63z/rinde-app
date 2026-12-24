# Ronda de 30 perfiles simulados (24/12/2026)

**Simulación, no prueba con personas.** Los 30 perfiles son inventados. Cada recorrido se dedujo leyendo el código de `main` en `e0f66c5`; la app no se ejecutó en esta sesión. Nada de esto es una tasa de éxito ni de adopción.

El recorrido completo y la decisión de cada perfil están en [perfiles-simulados-30.csv](perfiles-simulados-30.csv): edad, oficio, uso del celular, contexto, tarea, caso ficticio, recorrido, decisión, resultado previsto, fricción, archivo donde se ve y qué falta comprobar.

## Qué no repite

Dot hizo el 23/12 dos rondas con 20 perfiles en el navegador (issue #43): comparación básica de 200 g contra 500 g, 3×2 con presupuesto, libras contra 500 g, diferencias menores al 1 %, «1.250 g», masa contra volumen, guardado en lista, texto grande y Limpiar/Deshacer. Esta ronda no vuelve a esos casos. Cubre lo que Dot dejó pendiente (encontrar el historial) y tareas nuevas:

| Grupo | Perfiles | Casos nuevos |
| --- | --- | --- |
| Promociones | S01 a S08 | 2×1, segunda a mitad de precio, «3 por $2,50», promoción con IVA sin incluir, descuento de afiliado, 3×2 cuando se necesita uno, promoción puesta en el producto equivocado |
| Cantidad ambigua | S09 a S15 | «1.000 g», «2,500 g» con coma de miles, «1.000 ml», decimales legítimos en kg, L y lb, y «1000» escrito en kilos |
| Lista | S16 a S21 | Agregar desde el resultado, presupuesto superado, precio en caja distinto, copiar para WhatsApp y pegar una lista encima de otra |
| Guardar y recuperar | S22 a S30 | Al día siguiente, desde Radar o Cuenta, volver a comparar, exportar, sin red con cuenta, invitada que luego inicia sesión, borrar con algo pendiente, filtrar por categoría y TalkBack |

Perfiles de 23 a 70 años, con oficios y usos del celular distintos de los de Dot. Todos son mayores de edad.

## Resultados previstos

**Riesgo de error o de pérdida (4):**
- **S13, 1000 en kilos:** quien toca el atajo «1 kg» y luego corrige a 1000 compara 1000 kg. La app muestra «Más del 99 % de diferencia» sin decir que revise la unidad.
- **S07, promoción en el producto equivocado:** los dos bloques se ven iguales y el resultado favorece al otro producto.
- **S21, «Reemplazar mi lista»:** pegar una lista borra la anterior sin confirmar ni deshacer (`src/features/scanner/BloqueLista.tsx`). Es un problema de recuperación de datos, no una función nueva.
- **S27, invitada que inicia sesión:** con sesión, el historial muestra solo lo de la cuenta. Lo de invitada sigue en el teléfono, pero la persona puede creer que lo perdió (`src/services/repositorio.ts`).

**Correcto, con fricción:** S02 (condición de llevar 2), S06 (la app no sabe cuántos necesitas), S17 (en Manual no hay «Agregar a mi lista»; solo en el resultado de foto), S22 y S23 (ninguna pestaña dice «Historial»), S24 (volver a comparar crea otro registro), S25 («CSV»), S29 (se guarda en «Otro» si no se elige categoría).

**A comprobar en la app o en un teléfono:** S08 (si la promoción «varias por un precio fijo» exige igual el precio unitario), S20 (portapapeles en la APK y en iPhone), S25 (descarga en el teléfono), S26 y S30 (modo avión y TalkBack en un teléfono, filas A6, A8 y A9 del PR #68).

**Correcto según el código:** los demás. Incluye los tres casos de cantidad ambigua, que muestran la pregunta «¿Qué cantidad indica el envase?», y S04 y S05, donde el IVA y el afiliado cambian el ganador y la app lo refleja.

## Decisiones que salen de aquí

Ninguna pide una función nueva. Son de orden, texto o protección de datos, y las decide William con Dot:

1. Poner la unidad junto a «Cantidad» o en su etiqueta ([textos-comprension.md](textos-comprension.md)).
2. Añadir a «Más del 99 % de diferencia» una frase para revisar la unidad.
3. Pedir confirmación, o permitir deshacer, antes de «Reemplazar mi lista».
4. Explicar en el historial, no solo en Cuenta, que lo de invitado se queda en el teléfono.
5. Llevar S13, S21 y S27 al piloto o a una prueba en la app antes de cambiar nada.

## Cómo repetirlo de verdad

Con el visto bueno para `npm ci`, cada fila del CSV se puede ejecutar en el navegador con Playwright, como hizo Dot. Hasta entonces, la columna `resultado_previsto` es una predicción leída del código, no un resultado.
