# Rinde — Escáner de compra inteligente

Fotografía uno o dos productos en la percha: Gemini lee precio y contenido neto, Zod valida el JSON y TypeScript calcula el costo real por gramo, mililitro, unidad o uso.

**Regla de oro:** la IA solo extrae datos; la aritmética la hace `calculateRealCost()`.

## Stack

React 19 + Vite + TypeScript · Tailwind CSS v4 · React Hook Form + Zod · Supabase (Auth, Postgres + RLS, Storage) · Google Gemini (`@google/genai`) · Capacitor (APK Android) · Vitest

## Arranque

```bash
npm install
cp .env.example .env.local   # completar claves
npm run dev
```

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build a `dist/` |
| `npm test` | Pruebas Vitest (fórmulas y esquemas) |
| `npm run lint` | oxlint |
| `npm run verificar` | Máx. 150 líneas por archivo en `src/` |
| `npm run check` | typecheck + verificar + test + build (antes de cada commit) |
| `npm run cap:sync` | Build + copia a la plataforma nativa |

Con `VITE_USE_MOCK=true` (o sin claves) todo funciona con datos ficticios locales. Reglas de equipo, reparto de carpetas y seguridad: [CLAUDE.md](CLAUDE.md).

## Prueba de navegador

Instala Chromium para Playwright y ejecuta la prueba del escáner, el ajuste manual y el Radar:

```bash
npx playwright install chromium
npm run test:e2e
```

La prueba arranca su propio servidor local, intercepta la respuesta de Gemini y usa datos de demostración. Puedes usar Chrome instalado configurando `RINDE_E2E_BROWSER=chrome`.

## Estructura

```
src/
  schemas/rinde.schemas.ts   Contratos Zod (formularios, salida IA, alertas)
  lib/calculateRealCost.ts   Motor matemático puro + veredicto
  lib/normalizeText.ts       Búsqueda sin tildes
  services/geminiRinde.ts    Fotos → Gemini → safeParse → cálculo
  services/supabaseClient.ts Cliente Supabase (null si no hay claves)
  types/repositorio.ts       Contrato de datos (RepositorioRinde)
  services/repositorio*.ts   Adapters mock / Supabase + factory con respaldo offline
  data/offlineComparisons.ts Casos de demostración (ficticios)
supabase/migrations/0001_init.sql  Tablas, RLS por rol y bucket de fotos
capacitor.config.ts
```

## Supabase

1. Crear proyecto y ejecutar `supabase/migrations/0001_init.sql` en el SQL Editor.
2. Para nombrar inspectores: en Table Editor → `profiles`, cambiar `role` a `inspector` (los usuarios no pueden cambiar su propio rol).
3. Pendiente: Auth Hook para bloquear correos temporales.

## Android (Capacitor)

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

En la rama `feat/offline-capacitor`, el proyecto Android ya está inicializado. Usa JDK 21 y el SDK de Android indicado en `android/variables.gradle`. En Windows ejecuta `.gradlew.bat assembleDebug`. El APK de prueba se genera en `android/app/build/outputs/apk/debug/app-debug.apk`.

## Seguridad

Para probar Gemini, llena `GEMINI_API_KEY` en `.env.local` y ejecuta `npm run dev`. El navegador usa `/api/gemini/scan` en el servidor local de Vite. El build estático y el APK requieren un backend autenticado para habilitar Gemini en producción.

## Ramas

| Rama | Responsable | Alcance |
| --- | --- | --- |
| `main` | — | Base estable; solo merges revisados |
| `feat/core-ai-scanner` | William | Supabase, Zod, `calculateRealCost`, Gemini Vision, pantalla Escáner |
| `feat/offline-capacitor` | William | Respaldo offline, cámara nativa, APK |
| `feat/ui-forms-calculator` | María | Login/Registro, `ManualCompareForm` (RHF + Zod) |
| `feat/radar-ahorro-landing` | María | `SavingsRadar`, vista Inspector, landing |

Al cerrar sesión de trabajo, anotar en la Bitácora de `MASTER_SPEC_RINDE` qué rama se actualizó y qué componentes se crearon.
