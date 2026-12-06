# Rinde — reglas para humanos e IAs

Fuente única del reparto, las reglas y los checks. Si otro documento (Google Doc, Whimsical, prompt) contradice esta página, manda esta página.

## Reparto de carpetas (exclusivo)

| Persona | Ramas | Carpetas propias |
| --- | --- | --- |
| William | `feat/core-ai-scanner`, `feat/offline-capacitor` | `src/schemas`, `src/lib`, `src/services`, `src/types`, `src/data`, `supabase/`, `capacitor.config.ts`, `android/`, `App.tsx` |
| María | `feat/ui-forms-calculator`, `feat/radar-ahorro-landing` | `src/components`, `src/pages`, `src/index.css`, `landing/`, `brand/`, `src/data/mockComparisons.ts` |

- Tocar una carpeta ajena = pedido en el tablero ("Bloqueos y pedidos"), no edición directa.
- Cambiar un contrato (`src/schemas`, `src/types`, SQL) = avisar en la Bitácora de `MASTER_SPEC_RINDE` y actualizar los tres a la vez.
- William integra en `main` y adelanta las demás ramas. Nunca `push --force`.

## Arquitectura

Dependencias solo hacia abajo: `schemas/types → lib (puras, con tests) → services (adapters) → components (solo props) → pages → App`.

- **Regla de oro:** la IA extrae datos; `calculateRealCost()` hace la aritmética. Toda salida de Gemini pasa por `aiScanResponseSchema.safeParse()`.
- **Repository + Factory:** la UI usa `obtenerRepositorio()`; nunca importa `supabase` directamente. `VITE_USE_MOCK=true` trabaja sin claves ni red. Con Supabase, solo los fallos de red caen al mock; los rechazos de RLS se muestran.
- Operaciones futuras se declaran primero en `src/types/repositorio.ts` (stub `NoImplementadoError`).

## Reglamento de código

- TypeScript estricto (`strict`, `noUncheckedIndexedAccess`), sin `any`.
- Máximo 150 líneas por archivo en `src/` (`npm run verificar`).
- Comentario breve "Entrada · Proceso · Salida" en funciones importantes.
- Antes de cada commit: `npm run check` (typecheck + verificar + test + build).
- Finales de línea LF (`.gitattributes`).

## Seguridad

- En el front solo claves publicables. `.env*` fuera de git (salvo `.env.example`).
- `GEMINI_API_KEY` vive en el servidor local de Vite. Para web pública y APK, habilitar Gemini con un backend autenticado que gestione el secreto.
- RLS en todas las tablas; el rol `inspector` solo se asigna desde el dashboard.
- Datos de demostración 100 % ficticios. Nada de fotos ni datos reales de personas.
- Solo se declara "probado" lo que se ejecutó de verdad (APK en celular real, Gemini con clave real, RLS contra la base real).

## IAs externas

Cada IA trabaja en su rama/worktree, con tareas pequeñas y tiempo límite. Su salida se revisa y pasa `npm run check` antes de integrarse. Registrar en la bitácora de IA: herramienta · prompt sin datos privados · qué devolvió · qué se aceptó · cómo se verificó.
