# Cambios de contrato para pasar a MASTER_SPEC (15/12/2026)

Pendientes de copiar a la Bitácora de MASTER_SPEC_RINDE. Autor: Claude (pedido de William).

## Cierre de v2 (21/12/2026)

- **SQL `0010`** (aplicada en la base real el 22/12/2026): el autor borra su reporte pendiente; no se verifican pendientes de más de 16 días; `estado_cuota_gemini()` devuelve `{ usadas, restantes, limite }` sin gastar cupo.
- **`RepositorioRinde.eliminarAlertaPropia(id)`**: rechaza si no existe, es ajeno, ya se verificó, no hay sesión o no hay red. Quien cree otro repositorio debe incluirlo.
- **Worker:** cabecera `X-Rinde-Cuota-Restante` en `/scan` y `/guia`. Sin `0010` no se envía. El navegador la lee en `src/services/cuotaIa.ts` (`rinde:cuota:v1`, 1 hora, atada a la persona). El frontend y el Worker se pueden desplegar en cualquier orden.
- **`ProductoDuelo.descuentoPercent`** (0–90, opcional): descuento de afiliado, antes del IVA.
- **`rinde:precios_historia:v1`** (`src/schemas/historialPrecios.schemas.ts`): 300 productos y 12 precios cada uno, solo en el dispositivo. Se llena al guardar un duelo o un código. `minimo_historico` exige estar bajo el promedio; hasta ±5 % es `normal`.
- **CSV del historial:** dos columnas nuevas al final, `categoria` y `origen`.
- **Pruebas:** `historialPrecios*.test.ts`, `cuotaIa.test.ts`, `eliminarAlertaPropia.test.ts`, `server/sinConexion.test.ts`, `supabase/pruebas/`.

## Historial: `eliminarEscaneo` (21/12/2026)

- **Archivo:** `src/types/repositorio.ts`, `eliminarEscaneo(id: string): Promise<void>`. Sin cambios de SQL: `0008` ya permite borrar los escaneos propios.
- **Rechaza** si la comparación no existe o es ajena (RLS no borra ninguna fila) y si no hay red. Sin red no usa el respaldo local: parecería borrada y volvería al reconectar.
- **Pantalla:** falta el botón en el historial del Radar (carpeta de Codex).
- **Pruebas:** `src/services/repositorio.test.ts`, con base simulada.

## 1. Boletín del Radar: origen `rss`

- **Archivo:** `src/schemas/boletin.schemas.ts` (lo usan el Worker y el frontend).
- **Antes:** `origen: 'ia' | 'local'`.
- **Ahora:** `origen: 'ia' | 'rss' | 'local'`. La regla «cada noticia trae fuente y fecha» vale para `ia` y `rss`.
- **Worker** (`GET /api/gemini/boletin`): primero lee los RSS de El Universo, El Comercio, BCE e INEC; si no hay titulares de compra de los últimos 7 días, usa Gemini como antes; si tampoco, 502. Caché de 12 h a 6 h.
- **Frontend:** acepta `ia` y `rss`; `local`, 502 o respuesta inválida → consejos del dispositivo. Etiquetas: rss «Noticia con fuente», ia «Resumen IA», local «Consejo».
- **Compatibilidad:** frontend nuevo con Worker anterior funciona (sigue recibiendo `ia`). Frontend anterior con Worker nuevo **no** muestra noticias (descarta `rss` y enseña consejos): desplegar primero el frontend o los dos a la vez.
- **Pruebas:** `worker/src/boletinRss.test.ts`, `src/services/boletinRadar.test.ts`, `tests/e2e/noticias.spec.ts`.

## 2. Preferencias: `rindiEnBarra`

- **Archivo:** `src/schemas/preferencias.schemas.ts` (clave local `rinde:preferencias:v1`). No está en este PR: vive en la rama `design/pasada-visual`.
- **Cambio:** `rindiEnBarra: z.boolean().default(false)`. Las preferencias guardadas sin el campo leen `false` (Rindi flotante); no hace falta migrar la versión.
- **Uso:** Cuenta → «Rindi en la barra de abajo». Solo en el dispositivo; no toca Supabase.

## 3. Lista de compras: `pagado` (20/12/2026)

- **Archivo:** `src/schemas/listaCompra.schemas.ts` (clave local `rinde:lista:v1`). Solo en el dispositivo; no toca Supabase ni SQL.
- **Cambio:** `pagado: z.number().finite().nonnegative().optional()`. Ausente = sin comprar; presente = comprado por ese monto. Listas guardadas antes leen igual (sin migrar).
- **Cálculo** (`src/lib/listaCompra.ts`): gasto = `pagado ?? precio`; `pendiente` = suma de lo no comprado; `diferenciaCaja` = pagado − previsto de lo comprado.
- **Texto** (`src/lib/listaTexto.ts`): exporta `- [x]` / `- [ ]`; al importar, `[x]` marca comprado con `pagado = precio`.
- **Pruebas:** `listaCompra.test.ts`, `listaComprado.test.ts`, `tests/e2e/lista-comprado.spec.ts`.

## 4. Open Food Facts en el lector de código (20/12/2026)

- **Archivos:** `src/schemas/openFoodFacts.schemas.ts`, `src/services/openFoodFacts.ts`, `src/lib/cantidadNeta.ts`.
- **Llamada:** `GET https://world.openfoodfacts.org/api/v2/product/{codigo}.json?fields=…` con `fetchRinde`, 4 s de espera. En la APK, permitido en `src/expo/serviciosNativos.ts` (solo GET a `/api/v2/product/`).
- **Uso:** solo nombre y cantidad neta (g, ml o unidades). **Nunca precio.** Sin red, 404, tiempo agotado o cantidad no convertible → `null` sin aviso de error.
- **Pantalla:** `PrecioCodigo.tsx` muestra «Buscando producto…» y luego «Datos de Open Food Facts · falta el precio de percha». No sobrescribe lo que la persona escribió.
- **Licencia:** ODbL; se cita la fuente en pantalla.

## 5. Boletín: hasta 8 notas y caché de 2 h (20/12/2026)

- `boletinSchema.notas` pasa de `.max(5)` a `.max(8)`. **Desplegar primero el frontend**: un frontend anterior rechaza un boletín de 6 a 8 notas y muestra consejos locales.
- Worker: `BOLETIN_TTL_S = 2 * 60 * 60`; descarta titulares del mismo tema (≥ 50 % de palabras significativas en común); máximo 3 por medio.
- Nuevas claves locales (Zod): `rinde:boletin_vistos:v1` (máx. 50), `rinde:alertas_descartadas:v1`, `rinde:borrador_manual:v1`.

## 6. Fichas de Open Food Facts en el dispositivo (21/12/2026)

- **Archivos:** `src/schemas/openFoodFacts.schemas.ts` (`fichaOffGuardadaSchema`), `src/services/cacheFichasOff.ts`.
- **Clave local:** `rinde:off:v1`, lista de `{ codigo, fecha, ficha }`. Máximo 200 fichas, 30 días. Se borra con «Limpiar caché» de Cuenta. No toca Supabase ni SQL.
- **Uso:** `buscarEnOpenFoodFacts` y `useFichaOff` miran primero la caché; solo se guardan fichas completas.

## 7. Resumen del Radar: ahorro de la semana (21/12/2026)

- **Archivo:** `src/lib/radar.ts`. `ResumenRadar` suma `ahorroSemana: number` (dólares, 7 días) y `mejorAhorro: { product_name, ahorroPercent } | null`.
- **Pendiente de la UI:** `src/components/RadarSummary.tsx` ya los recibe en `summary`, pero todavía no los muestra.

## 8. Clerk y Supabase en el paquete inicial (21/12/2026)

- **Clerk bajo demanda:** `ProveedorSesion` descarga `ClerkSesion.tsx` si hay sesión guardada o al abrir Cuenta. En `src/pages` y `src/components`, `@clerk/react` se resuelve a `src/features/sesion/clerkDiferido.tsx` (`metro.config.js`, `vite.config.ts`): solo exporta `SignIn`, `UserButton` y `SignOutButton`. Un widget nuevo se agrega ahí.
- **Supabase:** `supabaseClient.ts` usa `@supabase/postgrest-js`. En ejecución solo existen `from()` y `rpc()`, sin `storage`, `auth` ni `realtime`.

## 9. Worker: errores y registros (21/12/2026)

- Un fallo inesperado (p. ej. Supabase caído) responde 503 `{ error }` con CORS; antes salía el error de Cloudflare. La ruta desconocida responde 404 en JSON.
- Cada petición deja un registro `{ evento: 'peticion', ruta, metodo, estado, ms }`, sin cuerpos, tokens ni datos de usuarios.

## 10. Fotos de etiquetas en Storage (24/12/2026)

- **Contrato:** `subirFotoEtiqueta(foto)` de `src/types/repositorio.ts` deja de lanzar `NoImplementadoError` y devuelve la ruta `<cuenta>/<id>.jpg`. En modo de prueba devuelve `mock/<id>.jpg`. Sin red **rechaza**: una ruta ficticia no debe acabar en un escaneo real. No cambia el SQL.
- **Transporte:** `PeticionNativa` suma `cuerpoBase64?: string` para cuerpos de imagen. El puente nativo todavía no lo lee.
- **Clave local nueva:** `rinde:salud:v1` (`src/schemas/salud.schemas.ts`), máximo 30 eventos. No sale del teléfono.
- **Sin probar:** una subida contra Supabase real.

## 11. Contenido de un envase en los duelos guardados (24/12/2026)

- **Contrato:** `product_a` y `product_b` de `NewScan` pasan a `ProductoCompra` (`src/schemas/rinde.schemas.ts`): `ProductInput` con `package_quantity?` opcional, el contenido de un envase en la unidad base. `quantity` y `price` siguen siendo los de toda la compra con su promoción (un 3×2 de 200 g guarda 600 g y el precio pagado), así el costo por unidad es el efectivo.
- **Lectura:** «Trae menos que antes» solo compara contra `package_quantity`. Un duelo guardado antes no lo tiene y no se usa para eso (no se deduce de la cantidad total); para el precio por unidad sí se usa.
- **SQL:** sin cambios ni migración: `scans.product_a` y `product_b` son `jsonb`.
