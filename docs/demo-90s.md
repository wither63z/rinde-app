# Demo de 90 segundos

Datos 100 % ficticios. Funciona con `npm run dev` sin claves (mock). La landing se abre en `/` y la app en `/app/`.

| Tiempo | Pantalla | Qué hacer | Qué decir |
| --- | --- | --- | --- |
| 0–10 s | Landing `/` | Mostrar el titular y el duelo animado; tocar «Abrir la app». | «El formato ahorro no siempre ahorra.» |
| 10–30 s | Escáner | Tomar las fotos y tocar «Comparar». Sin IA, «Probar ejemplo» en la tarjeta del detergente. | «La IA solo lee precio y contenido; la cuenta la hace la app.» |
| 30–50 s | Manual (prellenado) | Leer «Conviene A · Te ahorras 10 % en cada uso». Cambiar el precio de B a 7,50 y ver que pasa a «Conviene B · 5 %». | «Si la etiqueta se lee mal, se corrige a mano y el cálculo se actualiza.» |
| 50–65 s | Manual | Categoría «Limpieza» y guardar la comparación. | «Cada compra alimenta tu historial.» |
| 65–80 s | Radar | Top de la semana, ranking por categoría e historial. | «Las alertas de la comunidad solo se publican cuando un inspector las verifica.» |
| 80–90 s | Escáner sin red | Activar el modo avión con la app ya cargada. | «Sin internet: aviso claro, ajuste manual y casos de demostración.» |

## Prueba del 21/12 (Chromium, 375 × 812, mock, sin clave de Gemini)

Funcionó:
- Landing: el ejemplo muestra «$4,50», «$0,225 por lavada» y «Conviene A».
- Ejemplo de detergente: «Conviene A», 10 % en cada uso.
- B a 7,50: «Conviene B», 5 %. Es correcto: 0,2143 frente a 0,225 por uso.
- Guardado: «Comparación guardada.»; el Radar suma la comparación con 4,8 % de promedio y la muestra en el historial.
- Sin red (emulada en el navegador): aparece «Sin conexión» y siguen los «Casos sin internet».

## Pendientes del 06/12, resueltos en v2

- Unidad en singular: «$0,225 por uso», ya no «/ usos».
- Coma decimal en la landing y en la app: ambas usan `src/lib/formato.ts`.
- Categorías con su etiqueta: «Ferretería» y «Cuidado personal».

`src/lib/formato.test.ts` comprueba los tres puntos.

## Por revisar en pantalla (carpetas de Codex)

- El veredicto redondea a dos decimales desde $0,10: muestra «$0,23 por uso» y el formulario «$0,225 por uso». Está en `ResultadoComparacion.tsx` y `DuelResult.tsx`.

## Listo sin pantalla: no mostrar en la demo

Memoria de precios, descuento de afiliado, vuelto en efectivo, retirar un reporte propio y cupo de IA restante tienen motor y pruebas, pero ningún botón todavía.

## No probado

- Lectura con Gemini en esta prueba: no hay clave en este checkout.
- El modo avión real en un celular.
