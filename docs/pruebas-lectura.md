# Pruebas repetibles de lectura y veredicto

Casos en `src/features/scanner/casosLectura.ts` y pruebas en `casosLectura.test.ts`. Todas las etiquetas son ficticias y la respuesta de Gemini está simulada: estas pruebas no llaman a la IA. Recorren lo mismo que la pantalla: texto de la IA → `aiScanResponseSchema` → espacios A/B → `calculateRealCost()` → avisos.

`npx vitest run src/features/scanner/casosLectura.test.ts`

| Caso | Esperado | Observado (06/12) |
| --- | --- | --- |
| Empate: 2,00/500 g vs 4,00/1000 g | Empate, 0 %, sin sospechas | ✓ |
| «Ahorro» 8,75/35 usos vs 4,50/20 usos | Gana A, 10 %, sospecha en B | ✓ |
| Etiqueta borrosa (precio B ilegible) | Sin ganador; «Producto B: revisa precio.» | ✓ |
| Reduflación: 3,00/500 g vs 3,00/450 g | Gana A, 10 %, sospecha en B | ✓ |
| Unidades distintas (g vs unidades) | Sin ganador; aviso de unidades | ✓ |
| Foto solo en B con un producto | El producto queda en B; «Producto A: no se pudo leer…» | ✓ |

Una sospecha de la IA (`is_fake_offer_suspect`) solo se muestra como «Posible oferta engañosa». No crea ni verifica una alerta: eso lo hace un inspector en Radar.

**No cubierto:** la precisión de Gemini con fotos reales. Para medirla hacen falta fotos ficticias impresas o de percha sin personas, y anotar aquí el resultado.
