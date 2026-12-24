# Textos de Rinde: revisión pantalla por pantalla (24/12/2026)

**Propuesta, no aplicada.** Los textos de la interfaz los cambia Dot; este documento no toca componentes. Se leyó el código de `main` en `e0f66c5`. Ninguna frase se probó todavía con personas: la columna «Pregunta de comprensión» es para hacerlo en el [piloto de 10 minutos](piloto-10min.md) o en una ronda aparte.

Criterio: cada título dice dónde estás, cada botón dice qué pasa al tocarlo, cada error dice qué hacer, cada número dice de qué es, y siempre hay un siguiente paso. Un nombre propio («Rindi», «Radar») solo sirve si al lado se entiende qué es.

## 1. Primera visita

| Texto actual | Problema | Propuesta | Pregunta de comprensión |
| --- | --- | --- | --- |
| «Continuar» desactivado hasta marcar la casilla | No dice por qué no responde | Debajo: «Marca la casilla para continuar.» | «¿Qué tiene que hacer para entrar?» |
| «Versión 1… · Borrador para revisión» | «Borrador» resta confianza en lo que acepta | Se resuelve publicando los términos finales, no con otro texto | «¿Esto es definitivo?» |
| Bienvenida: «Guía opcional · Paso 1 de 3» | Claro | Sin cambio | — |

## 2. Escáner

| Texto actual | Problema | Propuesta | Pregunta |
| --- | --- | --- | --- |
| Pestaña «Escáner» y título «Comparar con fotos» | Lo primero que se ofrece es escribir a mano; el nombre empuja a la cámara | Pestaña «Comparar»; título «Compara dos productos» | «¿Dónde compararía dos arroces sin foto?» |
| «Escribir los precios a mano» / «Sin foto, sin cuenta y sin internet.» | Claro | Sin cambio | — |
| «Usar dos fotos» / «Usar una sola foto» | Claro | Sin cambio | — |
| «Ahorro estimado» y «… de ahorro posible en …» | No dice de qué periodo ni sobre qué | «Lo que habrías ahorrado en tus comparaciones guardadas» | «¿De dónde sale ese número?» |
| «Sin internet puedes» | Título incompleto | «Funciona sin internet» | — |
| Errores de lectura (`src/services/mensajesLectura.ts`) | Dicen qué pasó y ofrecen seguir a mano | Sin cambio | — |

## 3. Manual

| Texto actual | Problema | Propuesta | Pregunta |
| --- | --- | --- | --- |
| «Cantidad» | No dice en qué unidad, y la unidad está más abajo y empieza en gramos | «Cantidad (en gramos)», que cambie con la unidad elegida | «Si escribe 1 aquí, ¿1 qué?» |
| «¿En qué viene?» | Puede leerse como envase (funda, frasco) | «¿En qué unidad viene?» | — |
| «Promoción, descuento e IVA» (plegado) | La promoción, que es común, queda escondida con dos ajustes poco usados | «¿Tiene promoción? (3×2, 2×1…)» como título del bloque | «¿Dónde pondría un 3×2?» |
| «¿Tienes descuento de afiliado?» | «Afiliado» no lo usa todo el mundo | «¿Tienes descuento con tarjeta del local?» | — |
| «Falta sumar 15 %» | No dice qué es el 15 % | «Falta sumar el IVA (15 %)» | — |
| «Comparar por»: «Peso neto declarado en gramos», «Costo por día registrado» | «Declarado» y «registrado» son lenguaje técnico | «Peso que dice la etiqueta», «Cuántos días te duró» | — |
| «Por la misma cantidad, en 4 compras ahorras $X…» | ¿Por qué 4? | «Si lo compras 4 veces, ahorras $X» o quitar la línea | «¿Qué significa esa cifra?» |

## 4. Resultado

| Texto actual | Problema | Propuesta | Pregunta |
| --- | --- | --- | --- |
| «Conviene B» / «Te ahorras 7 % en cada 100 g» | Claro. Para arroz o detergente, «por kg» o «por litro» se compara mejor con el cartel | Elegir la referencia por kg o L cuando las cantidades sean grandes (presentación, no cálculo) | «¿Cuál llevaría y por qué?» |
| «Más caro por 100 g» | Claro | Sin cambio | — |
| «Condición: lleva 3 unidades de A y paga…» | Claro | Sin cambio | «¿Qué tiene que hacer para pagar ese precio?» |
| «Más del 99 % de diferencia por 100 g» | Casi siempre indica una unidad mal puesta | Añadir: «Revisa que las dos cantidades estén en la unidad correcta.» | — |

## 5. Errores de Manual

| Texto actual (`src/schemas`, `src/lib`) | Propuesta |
| --- | --- |
| «… debe ser un número finito» | «Escribe un número, por ejemplo 1,50.» |
| «No se puede comparar g con usos» | «Uno está en gramos y el otro en usos. Elige la misma clase de medida.» |
| «La promoción necesita cuántos paquetes llevas (N entero, 1 o más)» | «Escribe cuántas unidades llevas (1 o más).» |
| «La promoción necesita el precio total ($X mayor que 0)» | «Escribe cuánto pagas por todas.» |
| «Ambos productos deben usar la misma unidad para compararlos» | «Pon los dos en peso, los dos en volumen o los dos en unidades.» |

## 6. Guardar, lista e historial

| Texto actual | Problema | Propuesta |
| --- | --- | --- |
| «Comparación guardada.» + «Ver historial» | Claro | Sin cambio |
| «Límite de gasto (USD)» en la lista y «Tope de presupuesto semanal» en Cuenta | Tres palabras para lo mismo | Usar «presupuesto» en los dos lugares |
| «Copiar para WhatsApp» / «Pegar una lista» / «Reemplazar mi lista» | Claro; «Reemplazar» avisa que borra | Sin cambio |
| «Descargar CSV» (historial) | «CSV» no lo entiende todo el mundo | «Descargar mis comparaciones (hoja de cálculo)» |
| «Historial CSV» / «Historial JSON» (Cuenta) | Igual | «Para Excel» / «Para otra app» |

## 7. Radar

| Texto actual | Problema | Propuesta |
| --- | --- | --- |
| Pestaña «Radar» | Nombre creativo; además guarda el historial propio, que nadie busca ahí | Pestaña «Ofertas e historial», o mover el acceso al historial (decisión de William) |
| «Muro del Radar», «Top de la semana», «Ranking de ahorro por categoría» | Palabras prestadas | «Avisos de otros compradores», «Lo más visto esta semana», «Dónde más ahorraste» |
| «Traen menos» y errores con «reduflación» | «Reduflación» es técnico | «Ahora trae menos por el mismo precio» en todos los textos |
| «Ya no es así» | Puede leerse como opinión | «Este precio ya cambió» |
| «Resumen IA» | No dice qué resume ni si es fiable | «Resumen hecho con IA, revisa la fuente» |

## 8. Rindi y Cuenta

| Texto actual | Problema | Propuesta |
| --- | --- | --- |
| Pestaña o botón «Rindi» | Nombre propio sin pista | Etiqueta «Ayuda»; dentro, «Soy Rindi, el asistente de Rinde» |
| «Pregúntale a Rindi usa tu límite de IA…» | Claro | Sin cambio |
| «Estado del servicio»: «Supabase · Configurado / Modo demo» | Nombre de proveedor y jerga | «Guardado en línea: activo / solo en este teléfono» |
| «Modo local» (encabezado) | No se entiende | «Solo en este teléfono» |
| «Pendiente de red (N)» | Claro, pero no dice qué hacer | «N por subir: se suben solos cuando haya internet» |
| «Códigos memorizados» | Raro | «Códigos de barras guardados» |

## 9. Recorrido guiado

El paso «Radar» dice «Mira alertas de otros compradores, noticias y consejos» y no menciona el historial. Propuesta: «Aquí ves avisos de otros compradores y tus comparaciones guardadas.»

## Cómo probarlo

1. Elegir las 5 frases con más riesgo: «Cantidad», «Promoción, descuento e IVA», «Radar», «Rindi» y «Más del 99 %».
2. Enseñar cada pantalla 5 segundos y preguntar «¿Qué hace esto?» o «¿Qué haría aquí?». Anotar la respuesta tal cual.
3. Cambiar un texto solo si la respuesta muestra confusión en más de una persona. Lo decide William con Dot.
