# Worker de Gemini (producción)

Proxy seguro entre la app (web publicada y APK) y Gemini. La clave de Gemini **nunca** llega al cliente.

```
App (web / APK) ──POST /api/gemini/scan + JWT de Supabase──▶ Worker ──▶ Gemini
                                                   │
                                                   ├─ /rpc/usuario_actual  (¿token de Clerk válido?)
                                                   └─ rpc/consume_gemini_quota (¿le queda cupo?)
```

| Control | Dónde |
| --- | --- |
| Clave de Gemini como secreto del servidor | `wrangler secret put GEMINI_API_KEY` |
| Sesión de Supabase obligatoria (401 si no) | `worker/src/scanHandler.ts` |
| Cupo por usuario: 30 lecturas/hora, durable | `supabase/migrations/0003_gemini_quota.sql` |
| 1–2 fotos, ≤ ~1,5 MB c/u, JPEG/PNG/WebP verificado por firma | `server/scanContract.ts` |
| CORS solo para orígenes permitidos | `ALLOWED_ORIGINS`: producción en `wrangler.toml`; desarrollo en `.dev.vars` (ver `.dev.vars.example`) |
| Errores del proveedor sin detalles internos | `providerStatusToHttp()` |

El contrato JSON de Gemini no cambia: el Worker devuelve `{ text }` y el cliente valida con `aiScanResponseSchema` y calcula con `calculateRealCost()`.

## Desarrollo

No hace falta el Worker: `npm run dev` usa el servidor local de Vite (`server/gemini.ts`) con `GEMINI_API_KEY` en `.env.local`. Ambos comparten `server/scanContract.ts`.

## Desplegar

Requisitos: cuenta gratuita de Cloudflare y el proyecto Supabase con todas las migraciones de `supabase/migrations` aplicadas.

1. En `worker/wrangler.toml`, completar `SUPABASE_URL` y añadir a `ALLOWED_ORIGINS` el dominio de la web publicada.
2. Desde `worker/`:

   ```bash
   npx wrangler login
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put SUPABASE_ANON_KEY
   npx wrangler deploy
   ```

3. En el `.env.production` de la app (solo valores publicables), poner la URL que imprime `wrangler deploy`:

   ```
   EXPO_PUBLIC_GEMINI_ENDPOINT=https://rinde-gemini.<cuenta>.workers.dev/api/gemini/scan
   ```

4. Publicar la web y la APK: ver [docs/publicar.md](../docs/publicar.md).

## Orígenes del APK

Capacitor Android carga la app desde `https://localhost` (valor por defecto, ya incluido). Si se cambia `server.androidScheme` o `hostname` en `capacitor.config.ts`, actualizar `ALLOWED_ORIGINS`.

## Verificación

- `npm test` ejecuta `worker/src/scanHandler.test.ts` con dependencias simuladas: CORS, sesión, cupo, tamaño, firma de imagen y errores del proveedor.
- `cd worker && npx wrangler deploy --dry-run --outdir ../node_modules/.tmp/worker-dist` comprueba que empaqueta.
- **No probado todavía:** despliegue real, Gemini real y la función de cupo contra Supabase real.

Para no enviar telemetría de Wrangler: `WRANGLER_SEND_METRICS=false`.
