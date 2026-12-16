# Cambios de contrato para pasar a MASTER_SPEC (15/12/2026)

Pendientes de copiar a la Bitácora de MASTER_SPEC_RINDE. Autor: Claude (pedido de William).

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
