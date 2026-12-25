# Arquitectura de Rinde

La regla principal: **quitar o cambiar una pieza no debe dañar las demás.** Se cumple con tres cosas: capas en una sola dirección, un límite alrededor de cada bloque y pruebas que avisan si alguien rompe la regla.

## Las piezas grandes

| Carpeta | Qué es | Depende de |
| --- | --- | --- |
| `src/` | La app (web, PC y Android usan el mismo código) | De nadie |
| `landing/` | La página de presentación | Cálculo y textos de `src/` |
| `worker/` | Servidor que lee fotos con Gemini, en Cloudflare | Esquemas de `src/` y `server/` |
| `server/` | El mismo servicio para desarrollo local, y el formato que comparte con el Worker | Esquemas de `src/` |
| `supabase/` | Base de datos: tablas y permisos | De nadie |
| `app/` | Direcciones: `/` abre la landing y `/app/` la app | `src/expo` y `landing/` |

## Las capas de `src/`

Cada capa usa solo las que están debajo de ella en esta lista.

| Nivel | Carpeta | Qué va aquí |
| --- | --- | --- |
| Arriba | `App.tsx`, `main.tsx`, `expo/` | Une todo. `expo/` conecta con el celular |
| 6 | `pages/` | Una pantalla completa: junta datos y bloques |
| 5 | `features/` | Una función completa. **No importa a otra función** |
| 4 | `components/` | Piezas visuales reutilizables |
| 3 | `contextos/` | Sesión y teléfono, disponibles en toda la app |
| 2 | `services/` | Red, almacenamiento, vibración, configuración |
| 1 | `lib/`, `data/` | Cálculos puros, con pruebas, y textos fijos |
| 0 | `schemas/`, `types/` | Forma de los datos |

Si dos funciones necesitan lo mismo, eso baja a `services/` o `components/`.

`npm run verificar` lo comprueba con [verificar-capas.mjs](../scripts/verificar-capas.mjs): falla si se usa una capa superior, si una función importa a otra, si alguien consulta Supabase sin el repositorio o si hay imports en círculo. Corre en cada PR.

## Qué pasa si algo falla

| Falla | Qué ve la persona | Dónde está |
| --- | --- | --- |
| Un bloque (un buscador, una tarjeta) | Un aviso en su lugar; el resto sigue | [LimiteBloque](../src/components/LimiteBloque.tsx) |
| El punto de conexión, Rindi flotante o la bienvenida | Desaparece solo esa pieza | `LimiteBloque` con `silencioso` |
| Una pestaña entera | Aviso con «Intentar de nuevo»; las demás siguen | [LimitePestana](../src/components/LimitePestana.tsx) |
| La descarga de una pestaña | El mismo aviso; el botón recarga la app | [cargaDiferida](../src/services/cargaDiferida.ts) |
| Algo fuera de las pestañas | Aviso general, nunca una pantalla en blanco | `LimitePestana` en [App](../src/App.tsx) |
| Un dato guardado que ya no se entiende | Se aparta ese dato, con copia; los demás siguen | [almacenLocal](../src/services/almacenLocal.ts) |
| La red o el servidor de Supabase | Se guarda en el teléfono y se sube después, sin duplicar | [repositorio](../src/services/repositorio.ts) y [cola](../src/services/colaSincronizacion.ts) |

Los límites atrapan fallos **al dibujar**. Los de un botón o de la red se manejan con `try/catch` donde ocurren.

## Del escáner al historial

1. [ScannerScreen](../src/features/scanner/ScannerScreen.tsx) recibe una o dos fotos y [useDuelScan](../src/features/scanner/useDuelScan.ts) coordina la lectura.
2. [geminiRinde](../src/services/geminiRinde.ts) las envía al [Worker](../worker/src/index.ts) o al [servidor local](../server/gemini.ts). Comparten formato en [scanContract](../server/scanContract.ts).
3. [Zod](../src/schemas/rinde.schemas.ts) valida lo leído. La IA solo extrae datos: el ganador y el ahorro los calcula [evaluarDuelo](../src/lib/evaluarDuelo.ts).
4. La comparación se guarda con `obtenerRepositorio()` y el [Radar](../src/pages/SavingsRadar.tsx) la muestra.

## Repositorio: un solo lugar para los datos

La interfaz pide y guarda con [`obtenerRepositorio()`](../src/services/repositorio.ts). Ese archivo decide:

- **Sin claves o con `EXPO_PUBLIC_USE_MOCK=true`:** [repositorioMock](../src/services/repositorioMock.ts), datos en el teléfono y [ejemplos ficticios](../src/data/demoAlerts.ts).
- **Con Supabase:** [repositorioSupabase](../src/services/repositorioSupabase.ts). Si falla la red, usa el teléfono; un rechazo de permisos se muestra.

Cambiar de base de datos sería escribir otro archivo con el mismo [contrato](../src/types/repositorio.ts), sin tocar pantallas.

### Guardar sin duplicar ni perder

Si el servidor guarda pero la respuesta se pierde, la app no puede saberlo. Por eso:

1. [identidadEnvios](../src/services/identidadEnvios.ts) pone un `id` a cada guardado **antes** de enviarlo. Dos guardados de la persona son dos `id`, aunque los datos sean iguales.
2. Ante un fallo de red, 15 segundos sin respuesta o una pasarela caída (502 a 504, 520 a 524), el envío va a la [cola](../src/services/colaSincronizacion.ts) con ese mismo `id`. Un rechazo por permisos se muestra.
3. Al subirla, si la base responde que el `id` ya existe, se toma como guardado.

La cola se sube al volver la red, al regresar a la app, al cargar la sesión y, mientras quede algo de la cuenta actual, cada vez más espaciado: a los 20 s, 40 s, 80 s, 160 s y luego cada 5 min.

Cada envío lleva escrita la cuenta que lo guardó ([duenoSesion](../src/services/duenoSesion.ts)). Solo se sube con esa cuenta, y si la sesión cambia a mitad del envío, la base lo rechaza y queda pendiente. El historial de un invitado no se envía.

## Seguridad

- Los permisos los impone la base de datos (RLS); lo que oculta la app es solo comodidad.
- `GEMINI_API_KEY` vive en el Worker como secreto o en `.env.local` para desarrollo. En la app solo hay claves publicables.

## Lo que está unido a propósito

- **`App.tsx` importa muchas piezas.** Es el tablero que las conecta. No debe tener cálculos ni consultas.
- **La landing usa el cálculo de la app.** Así sus ejemplos nunca contradicen a Rinde.
- **Las categorías y unidades están en el código y en la base de datos.** La base debe validar por su cuenta; [contratoSql.test.ts](../server/contratoSql.test.ts) avisa si dejan de coincidir.

La versión visible se lee de `app.json` solo en `services/configPublica.ts` (metadatos de la misma app). Las pantallas no importan ese archivo directamente.
