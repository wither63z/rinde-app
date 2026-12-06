# Arquitectura de Rinde

## Del escáner al historial

1. [ScannerScreen](../src/features/scanner/ScannerScreen.tsx) recibe una o dos fotos y [useDuelScan](../src/features/scanner/useDuelScan.ts) conserva los espacios A y B y coordina la lectura.
2. [geminiRinde.ts](../src/services/geminiRinde.ts) envía las fotos al [servidor local](../server/gemini.ts) o al [Worker](../worker/src/index.ts). Ambos comparten el formato de la solicitud en [scanContract.ts](../server/scanContract.ts).
3. [Zod](../src/schemas/rinde.schemas.ts) valida precio, cantidad y unidad. Si faltan datos, el escáner permite corregir a mano. La [calculadora](../src/lib/calculateRealCost.ts) decide el ganador y calcula el ahorro por unidad.
4. [ManualComparisonPage](../src/pages/ManualComparisonPage.tsx) guarda una comparación por medio de [obtenerRepositorio](../src/services/repositorio.ts). El [Radar](../src/pages/SavingsRadar.tsx) consulta ese historial, muestra el ranking y permite reportar ofertas.

## Demostración y Supabase

- Sin configuración o con `VITE_USE_MOCK=true`, el [repositorio de demostración](../src/services/repositorioMock.ts) guarda las comparaciones y los reportes localmente. Los [ejemplos offline](../src/data/offlineComparisons.ts) y las [alertas ficticias](../src/data/demoAlerts.ts) permiten presentar el producto sin una cuenta.
- El [repositorio de Supabase](../src/services/repositorioSupabase.ts) realiza las consultas reales. Las políticas RLS de PostgreSQL controlan qué datos puede leer y modificar cada cuenta. La [sesión y el rol](../src/pages/useAccount.ts) controlan las acciones visibles y la base de datos verifica los permisos.
- Si falla la red con Supabase configurado, la selección del repositorio permite recurrir al almacenamiento local. Los errores de permisos se muestran en la app.

## Migraciones de la base de datos

| Archivo | Responsabilidad |
| --- | --- |
| [0001](../supabase/migrations/0001_init.sql) | Perfiles, escaneos, alertas, políticas por rol y bucket privado de fotos |
| [0002](../supabase/migrations/0002_scan_category.sql) | Categoría de cada comparación |
| [0003](../supabase/migrations/0003_gemini_quota.sql) | Cuota de lecturas de Gemini por usuario |
| [0004](../supabase/migrations/0004_block_disposable_email.sql) | Hook opcional para bloquear dominios de correo desechables |

Para pruebas con el proyecto real se aplican las migraciones en orden y se asigna el rol `inspector` mediante la administración de Supabase. El hook de registro se activa de forma explícita en el Dashboard.

## Dónde vive la clave

Para desarrollo, `GEMINI_API_KEY` se configura en `.env.local` y Vite la usa en el servidor local. Para web y Android de producción, el Worker recibe el secreto en Cloudflare y comprueba la sesión y la cuota. [Configuración del Worker](../worker/README.md)

## Qué se prueba

Los tests unitarios acompañan al código en `src/` y `worker/`. [Playwright](../tests/e2e/) comprueba el flujo de la cámara simulada al Radar y los tamaños de pantalla. [Casos de lectura](pruebas-lectura.md) y [guion de demo](demo-90s.md)
