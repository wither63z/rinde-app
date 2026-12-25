# Piloto de 10 minutos con compradores adultos

**Estado: preparado, no realizado.** Nadie ha sido contactado. Fecha, lugar y quién invita los decide William.

## Qué queremos saber

Si una persona adulta entiende qué le conviene sin leer una explicación larga, en tres tareas: comparar dos productos a mano, evaluar una promoción y encontrar su historial. Los puntos a observar salen de los [recorridos simulados](recorridos-simulados-v2.md).

## Qué no hace este piloto

- **Sin cuentas:** la persona usa Rinde como invitada en un teléfono del equipo.
- **Sin fotos:** solo Manual. No se usa la cámara, ni el Escáner por foto, ni Rindi con IA.
- **Sin telemetría nueva:** no se agrega ningún registro a la app. Todo se anota a mano en la [hoja de observación](piloto-10min-hoja.md).
- **Sin grabar:** ni audio, ni video, ni pantalla.
- **Sin datos reales:** los productos son inventados y nadie escribe su nombre, correo ni teléfono.
- Solo personas de 18 años o más.

## Preparación (una vez, antes del primer día)

1. **Versión:** un build de `main` en `e0f66c5` o posterior, **sin** el PR #67 (ese PR sube fotos a Supabase Storage).
2. **Teléfono:** de prueba, sin cuentas personales abiertas en Rinde. Abrir la app una vez con red para que guarde todo y luego activar el **modo avión**. Así nada sale del teléfono durante la sesión.
3. **Términos:** decidir si la persona ve la pantalla de términos (ver «Decisiones» abajo).
4. **Ensayo:** una persona del equipo hace las tres tareas con las tarjetas y confirma que la app da los resultados esperados de abajo. Si no coinciden, no empezar y avisar.
5. **Entre participantes:** Cuenta → «Borrar datos de este dispositivo». Comprobar que el historial queda vacío. Ese botón también borra la aceptación de términos y la bienvenida, pero conserva las preferencias: volver a poner el tamaño de texto y la apariencia de fábrica si la persona anterior los cambió.
6. Imprimir las tarjetas, una hoja de observación por persona y el texto de consentimiento.

## Tarjetas de productos (ficticios)

Precios finales, con IVA. Marcas inventadas.

| Tarea | Producto A | Producto B | Resultado esperado |
| --- | --- | --- | --- |
| 1. Comparar | Arroz «Valle Dorado», 1 kg, $1,70 | Arroz «La Cosecha», 5 lb, $3,60 | Conviene B, unos 7 % menos por la misma cantidad. B cuesta más en el cartel, pero trae más. |
| 2. Promoción | Detergente «Limpio Más», 1 L, $2,40, cartel «Lleva 3, paga 2» | Detergente «Brillo», 3 L, $5,10, sin promoción | Conviene A si llevas los 3 (pagas $4,80 por 3 L), unos 6 % menos. Sin la promoción, conviene B. |
| 3. Historial | La comparación del arroz guardada en la tarea 1 | — | La persona la encuentra y dice cuál convenía. |

Cuentas a mano: arroz A $1,70 por kg; B $3,60 ÷ 2,268 kg = $1,587 por kg. Detergente A $4,80 ÷ 3 L = $1,60 por L; B $5,10 ÷ 3 L = $1,70 por L.

## Guion (10 minutos)

| Minuto | Quien facilita dice o hace |
| --- | --- |
| 0–1 | Lee el consentimiento. Si la persona dice que sí, sigue; si no, agradece y termina. |
| 1–2 | «Vamos a probar la app, no a usted. No hay respuestas malas. Piense en voz alta si quiere.» Entrega el teléfono en la pantalla de inicio de Rinde. |
| 2–5 | **Tarea 1.** Muestra las tarjetas del arroz: «Quiere comprar arroz. Use Rinde para saber cuál le conviene y guarde la comparación.» Al terminar: «¿Cuál llevaría y por qué?» |
| 5–7 | **Tarea 2.** Tarjetas del detergente: «El A tiene esta promoción. ¿Cuál le conviene?» Al terminar: «¿Qué tendría que hacer para pagar ese precio?» |
| 7–8 | Pide que vuelva al Escáner. **Tarea 3:** «Busque la comparación del arroz que guardó.» |
| 8–10 | «¿Qué fue lo más confuso? ¿Qué le sobró?» Agradece. Recoge la hoja. |

Reglas para quien facilita:
- No explicar la app antes. Si la persona pregunta, devolver: «¿Qué haría usted?»
- Pistas solo tras unos 60 segundos sin avanzar, en este orden: 1) «Revise toda la pantalla». 2) Señalar la zona sin decir qué tocar. 3) Decir qué tocar. Anotar cuál fue necesaria.
- Si se pasa del tiempo, dejar la tarea y anotarla como no terminada. No alargar la sesión.

## Texto de consentimiento (leer en voz alta)

> Gracias por su tiempo. Estamos probando Rinde, una app que ayuda a comparar precios. La prueba dura unos 10 minutos y es voluntaria: puede parar cuando quiera, sin dar explicaciones.
>
> Usará un teléfono nuestro con productos y precios inventados. No le pediremos su nombre, teléfono ni correo, no tomaremos fotos y no grabaremos nada. Anotaremos en papel lo que hace en la app y lo que comenta, sin su nombre, solo con un código como «P01». Esas notas sirven solo para mejorar Rinde.
>
> Si tiene preguntas o quiere que borremos sus notas, puede escribir a [contacto que defina William]. ¿Acepta participar?

La persona responde de palabra. En la hoja se marca solo «aceptó: sí». No se pide firma ni datos para probar el consentimiento.

## Decisiones (de William)

- Quién invita, cuántas personas (se sugieren 5 a 8, con edades y oficios distintos) y dónde.
- Si hay incentivo. Este documento no promete ninguno.
- El contacto que va en el consentimiento y cuándo se destruyen las hojas.
- Si la persona ve los términos: la pantalla actual dice «Borrador para revisión». Opción A: el equipo los acepta antes en el teléfono de prueba, porque la persona no aporta datos. Opción B: mostrarlos y observar si frenan.
- Qué cambio justifica cada hallazgo. Se sugiere revisar un punto si se repite en 2 de cada 5 personas, pero es una regla para decidir, no un resultado.

## Después

Pasar las hojas a un resumen sin códigos de persona en un documento aparte, contar solo lo observado y marcar todo como «piloto pequeño, no representativo». Las hojas en papel se guardan hasta la fecha que defina William.
