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
- Producción: secreto del Worker (`wrangler secret put GEMINI_API_KEY`). Exige sesión de Clerk y un cupo de 30 lecturas por hora.
- El navegador y el APK nunca la reciben. Codex comprobó que no aparece en `dist/` ni en los recursos del APK.

## 3. Ejemplo calculado a mano (caso «Detergente», datos ficticios)

- A: $4,50 / 20 lavadas = **$0,225 por lavada**
- B («formato ahorro»): $8,75 / 35 lavadas = **$0,250 por lavada**
- Ahorro = (0,250 − 0,225) / 0,250 = **10 %** → «Conviene A · Te ahorras 10 % en cada uso».
- Coincide con la app, la landing y `casosLectura.test.ts`.

## 4. Demo sin internet

1. Abre la app con red para que se descargue y precargue todas las pestañas.
2. Activa el modo avión.
3. El indicador pasa a «Sin conexión» y «Comparar» explica que se use el ajuste manual.
4. «Casos sin internet» → «Probar ejemplo», guardar, Radar: todo funciona con el repositorio mock.

## 5. Qué se prueba dónde

| Comando | Qué cubre | Resultado del 21/12 |
| --- | --- | --- |
| `npm run check` | typecheck, ≤ 150 líneas, 441 pruebas Vitest en 60 archivos (cálculo, lectura, repositorio, Radar, lista, memoria de precios, cupo de IA, vuelto, Worker, service worker, formato) y build | ✓ |
| `npm run lint` | oxlint | ✓ sin errores (8 avisos) |
| `npm run test:e2e` | Playwright con Gemini simulado, 20 archivos: escáner y errores de red, código de barras, lista, Radar, noticias, Rindi, tarjeta compartida, tema oscuro, accesibilidad y tamaños de pantalla | ✓ 54/54 (Chromium) |
| `npm run worker:check` | empaquetado del Worker (dry-run) | ✓ |
| `bash supabase/pruebas/ejecutar.sh` | migraciones y permisos en PostgreSQL local, con un `auth.jwt()` simulado | ✓ 22 comprobaciones |
| Android | Cámara real, modo avión real y permisos | No se repitió el 21/12. Emulador ✓ el 06/12 (Codex). **Teléfono físico: pendiente.** |

En los PR hacia `main`, `.github/workflows/ci.yml` ejecuta `npm run check`, `npm run lint` y Playwright.

**Probado antes contra los servicios reales** (según `PROMPT_CODEX.md`): guardar escaneos en Supabase con token de Clerk y RLS, y leer etiquetas ficticias con Gemini por el Worker.

**No probado:** la migración `0010` en la base real (no está aplicada: hasta entonces el Worker no envía el cupo restante y nadie puede retirar un reporte propio), `eliminarEscaneo` y `eliminarAlertaPropia` contra Supabase real, Storage y el hook de correos.

**Uso sin conexión:** el `sw.js` generado se instaló en Chromium (42 recursos) y `/app/` abrió con el servidor apagado.

Nota: `npm run test:e2e` exporta su propia copia a `dist-expo/` y la sirve en el puerto 4175. Si ese puerto está ocupado, no arranca.
