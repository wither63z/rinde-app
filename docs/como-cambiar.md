# Cómo cambiar algo sin romper lo demás

Busca tu caso, toca solo esos archivos y al final comprueba. Para saber qué hace un archivo: [mapa-del-codigo.md](mapa-del-codigo.md).

## Siempre

1. Crea una rama desde `main`.
2. Haz el cambio.
3. Comprueba:

```bash
npm run check
```

```bash
npm run test:e2e
```

4. Abre un PR. Publicar es otro paso: [publicar.md](publicar.md).

Si `verificar` falla, el mensaje dice qué archivo usa algo que no debe. Lo normal es mover lo compartido a `services/` o `components/`.

## Cambios pequeños

| Quiero cambiar… | Dónde | Cuidado con |
| --- | --- | --- |
| **Apagar o encender un bloque** de Escáner o Radar | `banderasModulos` en `src/services/configPublica.ts` | Nada: están preparados para apagarse |
| El orden de los bloques bajo el Escáner | `orden` en `src/services/featureRegistry.ts` | En el Radar el orden está en `SavingsRadar.tsx` |
| Colores de la app | `@theme` en `src/index.css` | El tema oscuro está en el mismo archivo; `contraste-oscuro.spec.ts` revisa que se lea |
| Colores de la landing | `landing/src/temas.css`; los temas activos, en `temas.ts` | `landing-temas.spec.ts` |
| Preguntas y respuestas rápidas de Rindi | `src/data/ayudaRinde.ts` y `ayudaRindeMas.ts` | La landing usa las mismas |
| Pasos del recorrido | `src/features/tour/pasosRecorrido.ts` | `objetivo` debe existir como `data-tour` en un botón |
| Dónde flota Rindi | `src/features/shell/RindiFlotante.tsx` | El espacio del final está en `App.tsx` (`rindiFlota`) |
| El punto de conexión | `src/features/shell/EstadoApp.tsx` | `rindi.spec.ts` revisa los colores |
| Tarifas de IVA y promociones | `src/lib/promosIva.ts` | Cambia resultados: actualiza sus pruebas |
| Días para que un precio se considere viejo | `src/lib/frescuraPrecio.ts` | La base también rechaza verificar reportes de más de 16 días (`0010`) |
| Términos | `src/features/legal/Terminos.tsx` | Sube `VERSION_TERMINOS` en `useAceptacion.ts` para volver a pedir la aceptación, y sigue [terminos-revision.md](terminos-revision.md) |
| Lo que se le pide a Gemini | `PROMPT` en `server/scanContract.ts` | Hay que publicar el Worker |
| El logo | `public/icons/`, con los mismos nombres | Pasos en `public/icons/LEEME.md`; Android necesita una APK nueva |

## Agregar un bloque a una pantalla

1. Crea el componente en `src/components/` (solo recibe props) o en la carpeta de su función en `src/features/`.
2. Ponlo en la pantalla **dentro de un límite**, para que un fallo suyo no afecte al resto:

```tsx
<LimiteBloque nombre="las recetas"><Recetas datos={datos} /></LimiteBloque>
```

3. Si quieres poder apagarlo, agrega su bandera en `configPublica.ts` y su fila en `featureRegistry.ts`.

## Agregar una pestaña

1. Agrega su nombre a `Destino` en `src/types/navegacion.ts`. TypeScript marcará todos los lugares que falten.
2. Crea la pantalla en `src/pages/` y regístrala en `src/pages/pestanas.ts`.
3. Muéstrala en `src/App.tsx` y agrega su botón en `src/features/shell/BarraInferior.tsx`.

## Quitar una función

1. Si es un bloque con bandera, apágalo primero y publícalo así. Es lo más seguro y se puede deshacer.
2. Para borrarla, quita su uso en la pantalla y después su carpeta. `npm run typecheck` muestra lo que quedó suelto.
3. No borres la clave donde guardaba datos sin pensar en quien ya la usa: ver [datos-guardados.md](datos-guardados.md).

## Agregar una categoría, unidad o tipo de alerta

Está en dos lugares que deben coincidir:

1. Migración nueva en `supabase/migrations/` que amplíe el `check` de la columna. Aplícala **antes** de publicar la app.
2. La lista en `src/schemas/rinde.schemas.ts`, y su texto visible en `categoryLabels.ts` o `etiquetas.ts`.

`contratoSql.test.ts` falla si se te olvida uno. Quien tenga una APK anterior seguirá sin conocer el valor nuevo.

## Guardar o consultar un dato nuevo en la base

1. Declara la operación en `src/types/repositorio.ts`.
2. Escríbela en `repositorioMock.ts`, en `repositorioLocal()` y en `repositorioSupabase.ts`. TypeScript avisa si falta alguna.
3. Si toca tablas: migración con permisos RLS y prueba en `supabase/pruebas/`.
4. La pantalla la usa con `obtenerRepositorio()`, nunca con Supabase directo.

## Cambiar el servidor de Gemini

La app y el Worker se publican por separado, y las APK instaladas no se actualizan solas. Por eso **agrega campos, no quites ni renombres** los que ya usa una versión publicada. Publica primero el Worker y después la app.
