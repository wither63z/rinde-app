# Guía rápida para revisar Rinde

## 1. Recorrido de una foto

| Paso | Archivo | Qué pasa |
| --- | --- | --- |
| Captura | `src/features/scanner/PhotoSlot.tsx` | Expo ImagePicker abre la cámara en móvil. En web se usa `<input capture="environment">`. |
| Compresión | `src/lib/imagen.ts` | JPEG de ≤ 1024 px para gastar menos datos y cupo. |
| Envío | `src/services/geminiRinde.ts` | `POST /api/gemini/scan` con 1–2 imágenes. No viaja ninguna clave. |
| Servidor | `server/gemini.ts` (dev) · `worker/` (producción) | Valida tamaño y firma de la imagen (`server/scanContract.ts`) y llama a Gemini con `responseJsonSchema`. |
| Validación | `aiScanResponseSchema.safeParse()` | Si falla, `extraerParciales()` rescata los campos válidos y se ofrece el ajuste manual. |
| Espacios A/B | `src/features/scanner/duelSlots.ts` | Cada producto queda en su espacio; `revisarLectura()` dice qué dato falta. |
| Cálculo | `src/lib/calculateRealCost.ts` | **Solo TypeScript** calcula costo por unidad, ganador y % de ahorro. La IA nunca da cifras. |

## 2. Dónde está la clave de Gemini

- Desarrollo: `GEMINI_API_KEY` en `.env.local` (ignorado por git), leída solo por el servidor de Vite.
- Producción: secreto del Worker (`wrangler secret put GEMINI_API_KEY`). Exige sesión de Supabase y un cupo de 30 lecturas por hora.
- El navegador y el APK nunca la reciben. Codex comprobó que no aparece en `dist/` ni en los recursos del APK.

## 3. Ejemplo calculado a mano (caso «Detergente», datos ficticios)

- A: $4,50 / 20 lavadas = **$0,225 por lavada**
- B («formato ahorro»): $8,75 / 35 lavadas = **$0,250 por lavada**
- Ahorro = (0,250 − 0,225) / 0,250 = **10 %** → «Compra A: te ahorras 10% real por cada uso».
- Coincide con la app, la landing y `casosLectura.test.ts`.

## 4. Demo sin internet

1. Abre la app con red para que se descargue y precargue todas las pestañas.
2. Activa el modo avión.
3. El indicador pasa a «Sin conexión» y «Comparar» explica que se use el ajuste manual.
4. «Casos sin internet» → «Probar ejemplo», guardar, Radar: todo funciona con el repositorio mock.

## 5. Qué se prueba dónde

| Comando | Qué cubre | Resultado del 06/12 |
| --- | --- | --- |
| `npm run check` | typecheck, ≤ 150 líneas, 69 pruebas Vitest (cálculo, lectura, Worker, contrato de fotos, formato) y build | ✓ |
| `npm run lint` | oxlint | ✓ sin avisos |
| `npm run test:e2e` | Playwright, Chrome con Gemini simulado: flujo hasta el Radar, solo B, respuesta parcial, cámara cancelada, 429/503/sin red con reintento, respuesta tardía, teclado y anuncios del escáner, 320 px y zoom 200 %, fotos rechazadas 400/413, 5 tamaños de pantalla | ✓ 19/19 (`RINDE_E2E_BROWSER=chrome`) |
| `npm run worker:check` | empaquetado del Worker (dry-run) | ✓ |
| Android | Cámara real, modo avión real y permisos | Emulador ✓ (Codex). **Teléfono físico: pendiente.** |

**No probado:** Gemini con fotos reales en producción, el Worker desplegado y Supabase real (migraciones 0001–0004, RLS, Storage, hook de correos).

Nota: con el servidor de vista previa de Vite abierto en el mismo proyecto, `npm run test:e2e` no arranca, porque Vite impide dos servidores a la vez. Ciérralo antes de correr las pruebas.
