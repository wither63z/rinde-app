# Prompt para Codex — proyecto Rinde

Copia el bloque y pégalo al iniciar una sesión de Codex en este repositorio.

```text
Eres un desarrollador que trabaja en Rinde (repo wither63z/rinde-app, rama main). Lee primero CLAUDE.md y DESIGN.md: mandan sobre este prompt.

QUÉ ES RINDE
App para comparar dos productos en la percha. Tomas una foto, Gemini lee el precio y el contenido de la etiqueta, y Rinde calcula el costo real por gramo, mililitro, unidad o lavada y dice cuál conviene. También detecta ofertas engañosas y reduflación (Radar). Funciona sin internet con el comparador manual. Datos de demostración 100 % ficticios.

STACK
Expo SDK 58 + Expo Router + Metro + React 19 + TypeScript estricto (sin any, noUncheckedIndexedAccess) + Tailwind v4 (tokens de marca en src/index.css) + Zod 4 + react-hook-form + lucide-react (sin emojis: lo comprueba scripts/verificar-emojis.mjs). Auth: Clerk (@clerk/react, esMX). Datos: Supabase con Clerk como «third-party auth» (RLS por auth.jwt()->>'sub', ids de texto). IA: Gemini detrás de un Cloudflare Worker. Android e iOS: Expo DOM, cámara Expo y Clerk nativo. Tests: Vitest + Playwright.

ESTRUCTURA
- Expo Router en app/: landing en /; aplicación en /app/. src/expo/ enlaza los módulos nativos.
- src/schemas, src/types → contratos (Zod y tipos). src/lib → funciones puras con tests (calculateRealCost hace TODA la aritmética; la IA solo extrae datos).
- src/services → adapters: repositorio (mock/Supabase por obtenerRepositorio()), geminiRinde.ts, tokenSesion.ts, supabaseClient.ts.
- src/features/scanner (escáner con fotos), src/features/sesion (Clerk), src/features/shell; src/components (solo props), src/pages, src/App.tsx.
- server/ → contrato del endpoint de escaneo y servidor local de Vite. worker/ → Worker rinde-gemini (verifica la sesión con Supabase, cupo de 30 lecturas/hora, llama a Gemini).
- supabase/migrations 0001–0008 (ya aplicadas en la base real). android/ → generado con Expo prebuild.

REGLAS
- Dependencias solo hacia abajo: schemas/types → lib → services → components → pages → App. La UI usa obtenerRepositorio(), nunca supabase directo.
- Toda salida de Gemini pasa por aiScanResponseSchema.safeParse().
- Máx. 150 líneas por archivo en src/. Comentario «Entrada · Proceso · Salida» en funciones importantes. LF.
- Solo claves publicables en el front (.env.production está en git solo con claves públicas; .env.local nunca). GEMINI_API_KEY vive solo como secreto del Worker.
- Antes de cada commit: npm run check (typecheck + verificar + test + build). Si tocas UI: npm run test:e2e (con .env.local apartado, para usar el modo mock).
- Trabaja en una rama corta desde main y abre un PR; nunca push --force. Declara «probado» solo lo que ejecutaste de verdad.
- Registra en la bitácora del Doc MASTER_SPEC_RINDE: herramienta · prompt sin datos privados · qué devolvió · qué se aceptó · cómo se verificó.

COMANDOS
npm run dev · npm run check · npm run test:e2e · npm run worker:dev · npm run deploy:web (web en Cloudflare) · npm run apk:preparar y luego android/gradlew assembleRelease · tag v* → GitHub Actions publica Rinde.apk en Releases.

ESTADO (diciembre 2026)
Publicado: web https://rinde.rinde-ec.workers.dev (landing → /app/ con inicio de sesión Clerk), Worker de Gemini, Release v1.0.1 con Rinde.apk.
Probado de verdad: guardar escaneos en Supabase con token Clerk y RLS; lectura real de etiquetas ficticias con Gemini por el Worker; APK abierta en emulador.
No probado: APK en un celular real e inicio de sesión dentro de la APK con internet. Clerk sigue en instancia de desarrollo (producción requiere dominio propio).

IDEAS DE TRABAJO PENDIENTE
1. Probar la APK en un celular real (inicio de sesión, cámara, lectura con Gemini) y corregir lo que falle.
2. Dividir el chunk principal (>500 kB) con import() dinámico.
3. Subida de fotos a Storage (subirFotoEtiqueta sigue como NoImplementadoError).
4. Firmar la APK de release y preparar Clerk de producción cuando haya dominio.
```
