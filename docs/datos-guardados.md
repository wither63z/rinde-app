# Qué guarda Rinde y dónde

## En el teléfono (`localStorage`)

Cada dato lo maneja el archivo indicado. Para cambiar uno, toca ese archivo y nada más.

| Clave | Contenido | Archivo en `src/` |
| --- | --- | --- |
| `rinde:lista:v1` | Lista de compras y presupuesto | `services/listaLocal.ts` |
| `rinde:cola:v1` | Comparaciones y reportes por subir, cada uno con la cuenta que lo guardó | `services/colaSincronizacion.ts` |
| `rinde:mock:v1` | Comparaciones del invitado; sin Supabase, también los reportes | `services/repositorioMock.ts` |
| `rinde:mock:v1:<cuenta>` | Copia de lo que esa cuenta guardó sin red | `services/repositorioMock.ts` |
| `rinde:dueno:v1` | Id de la última cuenta comprobada; se borra al salir | `services/duenoSesion.ts` |
| `rinde:preferencias:v1` | Tema, texto, ciudad, IVA, lugar de Rindi | `services/preferenciasLocal.ts` |
| `rinde:codigos:v1` | Productos por código de barras | `services/codigosLocales.ts` |
| `rinde:precios_historia:v1` | Precios vistos por producto | `services/historialPreciosLocal.ts` |
| `rinde:borrador_manual:v1` | Lo que se estaba escribiendo en Manual | `services/borradorManual.ts` y `components/afiliacion.ts` |
| `rinde:lecturas:v1` | Lecturas recientes de la IA, para no repetirlas | `services/cacheLecturas.ts` |
| `rinde:off:v1` | Fichas de Open Food Facts | `services/cacheFichasOff.ts` |
| `rinde:cuota:v1` | Lecturas de IA que quedan en la hora | `services/cuotaIa.ts` |
| `rinde:salud:v1` | Últimos 30 fallos de pantalla y ahorros de red, sin datos personales | `services/registroSalud.ts` |
| `rinde:fechas:v2:…` | Fechas de apertura y fin de un envase | `components/fechasRendimiento.ts` |
| `rinde:mis-reportes:v1` | Reportes enviados desde este teléfono | `components/radar/misReportesLocal.ts` |
| `rinde:alertas_descartadas:v1` | Alertas marcadas «Ya no es así» | `services/alertasDescartadas.ts` |
| `rinde:boletin_vistos:v1` | Noticias ya mostradas | `services/boletinVistos.ts` |
| `rinde:radar_visto_en:v1` | Última visita al Radar | `services/visitaRadar.ts` |
| `rinde:onboarding:v1` | Si ya vio la bienvenida | `services/onboardingLocal.ts` |
| `rinde:terminos` | Versión de los términos aceptada | `features/legal/useAceptacion.ts` |
| `rinde:respaldo:…` | Copia de un dato que no se entendió completo | `services/almacenLocal.ts` |
| `rinde-landing-tema` | Color de la landing que le tocó | `landing/src/temas.ts` |

«Borrar datos de este dispositivo» en Cuenta borra las claves `rinde:*` menos las preferencias, sin borrar la cuenta ni el historial en línea. Si existe una cola pendiente de cualquier cuenta o una copia de recuperación no vacía o ilegible, se detiene antes de borrar nada. Así no se pierden datos que aún no llegaron al servidor.

### Varias cuentas en un teléfono

- Lo pendiente se sube solo con la cuenta que lo guardó. Si entra otra persona, espera a que vuelva su dueño.
- Lo de un invitado, y lo pendiente de una versión anterior (que no decía de quién era), se queda en el teléfono: no pasa a ninguna cuenta.
- La lista, los códigos y los precios vistos son del teléfono, no de una cuenta.

### Cambiar la forma de un dato sin borrar lo de nadie

Quien actualiza ya tiene datos guardados con la forma anterior.

- **Agregar un campo:** hazlo opcional en el esquema.
- **Retirar un valor** (por ejemplo, un tipo de local): los productos se conservan sin esa etiqueta.
- **Validar una lista:** elemento por elemento, con `soloValidos()` de `almacenLocal.ts`. Si se valida entera, un solo dato antiguo la vacía.
- **Antes de sobrescribir** algo que no se entendió completo: `respaldar(clave)`. La app no restaura esa copia sola; sirve para recuperarla a mano o con una versión corregida.
- **Cambio total de forma:** usa una clave `:v2` y convierte lo que había en `:v1`.

Prueba el caso en `src/services/almacenLocal.test.ts`.

## En la base de datos (Supabase)

El `id` de `scans` y `price_alerts` lo pone la app; las APK anteriores lo dejan vacío y lo pone la base.

| Tabla | Contenido | Quién puede verla |
| --- | --- | --- |
| `profiles` | Usuario y rol | Cada persona, su perfil; el rol `inspector`, todos |
| `scans` | Comparaciones guardadas | Cada persona, las suyas |
| `price_alerts` | Reportes del Radar | Los verificados; los propios; el rol `inspector`, todos |
| `gemini_usage` | Lecturas de IA usadas por hora | Solo mediante funciones de la base |

Las fotos de etiquetas van al depósito `label-photos` de Supabase Storage, como `<cuenta>/<id>.jpg`: hasta 800 px, 2 MB y sin ubicación ni otros datos EXIF. El envío está en `services/storageFotos.ts`; lo usa el formulario de reportes del Radar. Las ven la propia cuenta y el rol `inspector`. Retirar el reporte no borra la foto.

Los permisos exactos están en las migraciones, y se prueban con `bash supabase/pruebas/ejecutar.sh`.

| Migración | Qué hace |
| --- | --- |
| `0001` a `0003` | Tablas iniciales, categoría y cupo de Gemini |
| `0004` | Función contra correos desechables (`0007` la retira) |
| `0005` y `0006` | Permisos mínimos |
| `0007` y `0008` | Tablas y permisos para las cuentas de Clerk. **`0007` borra y vuelve a crear las tablas: nunca se repite en la base real** |
| `0009` | Ofertas reales y cobros irregulares en el Radar |
| `0010` | Retirar un reporte propio, no verificar vencidos y consultar el cupo |

Una migración aplicada **no se edita**: se escribe otra. El rol `inspector` solo se asigna desde el panel de Supabase.
