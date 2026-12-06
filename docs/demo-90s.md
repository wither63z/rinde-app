# Demo de 90 segundos

Datos 100 % ficticios. Funciona con `npm run dev` sin claves (mock). La landing está en `feat/radar-ahorro-landing`, en `/landing/`.

| Tiempo | Pantalla | Qué hacer | Qué decir |
| --- | --- | --- | --- |
| 0–10 s | Landing `/landing/` | Mostrar el titular y el duelo animado; tocar «Probar en el navegador». | «El formato ahorro no siempre ahorra.» |
| 10–30 s | Escáner | Tomar foto A y B. Con IA, «Comparar». Sin IA, tocar «Probar ejemplo: Detergente». | «La IA solo lee precio y contenido; la cuenta la hace la app.» |
| 30–50 s | Manual (prellenado) | Leer «Compra A: 10 % por cada uso». Cambiar el precio de B a 7,50 y ver que pasa a «Compra B: 5 %». | «Si la etiqueta se lee mal, se corrige a mano y el cálculo se actualiza.» |
| 50–65 s | Manual | Categoría «limpieza» → «Guardar comparación». | «Cada compra alimenta tu historial.» |
| 65–80 s | Radar | Top de la semana (alertas verificadas), ranking por categoría y historial. | «Las alertas de la comunidad solo se publican cuando un inspector las verifica.» |
| 80–90 s | Escáner sin red | Activar el modo avión con la app ya cargada y tocar «Comparar». | «Sin internet: aviso claro, ajuste manual y casos de demostración.» |

## Prueba del 06/12 (Chrome del panel, 375 × 812, mock, sin clave de Gemini)

Funcionó:
- Landing sin desplazamiento horizontal. El botón del APK está desactivado y explica por qué.
- Foto solo en B → «Comparar» → aviso «Gemini no está configurado…», con «Corregir a mano» y «Nuevo duelo».
- Ejemplo de detergente prellenado: «Compra A: 10 %».
- B a 7,50 → «Compra B: 5 %». Es correcto: 0,2143 frente a 0,225 por uso.
- Guardado con categoría: el Radar muestra «Limpieza · 1 comparación · 4,8 %» y el historial.
- Sin red (simulada con `navigator.onLine` y el evento `offline`, no con la red cortada): «En línea: no» y «Sin conexión: usa el ajuste manual…».

Corregido en esta rama: los botones de foto no tenían nombre accesible. Ahora dicen «Tomar foto del producto A/B».

Para Codex (sus archivos):
- La tarjeta muestra «$0,225 / usos»; debería decir «/ uso».
- La landing usa «$4.50» y la app «0,225»: falta unificar el separador decimal.
- La categoría aparece como «ferreteria»; la etiqueta debería ser «Ferretería».

No probado:
- Lectura real con Gemini, porque no hay clave en este checkout.
- Los avisos nuevos por producto, en pantalla: necesitan una respuesta de la IA. Su lógica está cubierta por pruebas.
- El modo avión real en un celular.
