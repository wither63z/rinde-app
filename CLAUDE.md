# Rinde — reglas para humanos e IAs

Guía de contribución. El [README](README.md) orienta a quienes revisan el código. Los acuerdos y avances de cada rama se registran en MASTER_SPEC_RINDE.

## Reparto de carpetas (exclusivo)

| Responsable | Ramas y áreas |
| --- | --- |
| William | Coordinación e integración en main; arquitectura y diagramas |
| Claude | Escáner, pruebas de lectura, Worker de Gemini y landing |
| María (IA: ChatGPT/Gemini/OpenCode) | Integración de la app, Manual, Radar, Cuenta, Playwright y Android |
| María | Ícono definitivo y acceso al proyecto de Supabase |

- Tocar una carpeta ajena = pedido en el tablero ("Bloqueos y pedidos"), no edición directa.
- Cambiar un contrato (`src/schemas`, `src/types`, SQL) = avisar en la Bitácora de `MASTER_SPEC_RINDE` y actualizar los tres a la vez.
- Solo existe `main`: cada cambio va en una rama corta desde `main` con PR, y se borra al integrarse. Nunca `push --force`.
- Para Codex u otra IA: pegar [PROMPT_CODEX.md](PROMPT_CODEX.md) al iniciar.

## Arquitectura

Dependencias solo hacia abajo: `schemas/types → lib y data (puras, con tests) → services (adapters) → contextos → components → features → pages → App`. Una función de `features/` no importa a otra. `npm run verificar` lo comprueba.

Documentación en [docs/README.md](docs/README.md). Al crear, mover o quitar un archivo de `src/`, actualizar [docs/mapa-del-codigo.md](docs/mapa-del-codigo.md).

- **Aislar fallos:** cada bloque de una pantalla va dentro de `LimiteBloque`. Lo guardado en el teléfono se lee con `src/services/almacenLocal.ts`.

- **Regla de oro:** la IA extrae datos; `calculateRealCost()` hace la aritmética. Toda salida de Gemini pasa por `aiScanResponseSchema.safeParse()`.
- **Repository + Factory:** la UI usa `obtenerRepositorio()`; nunca importa `supabase` directamente. `VITE_USE_MOCK=true` trabaja sin claves ni red. Con Supabase, solo los fallos de red caen al mock; los rechazos de RLS se muestran.
- Operaciones futuras se declaran primero en `src/types/repositorio.ts` (stub `NoImplementadoError`).

## Reglamento de código

- TypeScript estricto (`strict`, `noUncheckedIndexedAccess`), sin `any`.
- Máximo 150 líneas por archivo de código, configuración o documentación, comprobado con `npm run verificar`. El lockfile y los archivos generados se excluyen en el script.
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
