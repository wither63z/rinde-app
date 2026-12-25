# Prueba física de la v2.3.0 en Android y iPhone

Lista para repetir en un teléfono real antes de publicar la APK 2.3.0. Preparada el 24/12/2026.
Usa solo datos ficticios y una cuenta de prueba. **Nunca desinstales la app para resolver un problema:** desinstalar borra lo guardado en el teléfono ([datos-guardados.md](datos-guardados.md)).

Cada fila dice qué se comprobó sin teléfono y qué falta en el dispositivo real:

- **Simulación:** Playwright en Chromium con la vista de un Pixel 7, sin service worker, en el CI de `main` (`e0f66c5`, 24/12/2026, todo en verde). No es un teléfono.
- **Real:** lo que solo cuenta como probado si se hace en el teléfono. Hasta entonces, «pendiente».

## 1. Antes de empezar: qué APK hay instalada

Revisión de los binarios publicados (24/12/2026, leyendo el manifiesto y el bloque de firma de cada APK):

| APK | Paquete | versionName | versionCode | Arquitecturas | Firma (SHA-1 del certificado) |
| --- | --- | --- | --- | --- | --- |
| GitHub Release v1.0.1 | `app.rinde.scanner` | 1.0 | 1 | arm64, armv7, x86, x86_64 | `dd:d4:0b:69…a4:97` (**otra clave**) |
| GitHub Release v2.0.0, v2.1.0 y v2.2.0 | `app.rinde.scanner` | 2.0.0 | 1 | arm64, armv7, x86, x86_64 | `5e:8f:16:06…f6:25` (depuración de Expo) |
| Descarga de la web (`/descargas/Rinde.apk`) | sin revisar | sin revisar | sin revisar | sin revisar | sin revisar |
| 2.3.0 desde `main` | `app.rinde.scanner` | 2.3.0 | 2 | arm64 | depuración de Expo, si se compila con `npm run apk:preparar` |

Qué significa:

- Las tres v2 de GitHub dicen «2.0.0» por dentro aunque la etiqueta sea 2.1.0 o 2.2.0: no se subió `version` en `app.json` entre ellas.
- La 2.3.0 (versionCode 2) se instala **encima** de cualquier v2 de GitHub sin perder datos: misma clave y número mayor.
- Quien tenga la **v1.0.1** no puede actualizar a ninguna v2: Android la rechaza por la firma. No desinstalar: dejarla como está y anotar el caso.
- La APK de la web no se pudo descargar desde el entorno de revisión. Antes de publicar, comprobar en una PC: `apksigner verify --print-certs Rinde.apk` y `aapt2 dump badging Rinde.apk`.
- La de la web es solo arm64: no se instala en teléfonos de 32 bits. Para esos queda la de Releases.
- La clave de depuración de Expo es pública: cualquiera puede firmar una APK que Android acepte como actualización de Rinde. Es una razón para pasar a una clave propia.
- Si se cambia a una clave propia (PR #67), la primera APK con esa clave **no** se instalará encima de las actuales. La rotación de firma (esquema v3, `apksigner rotate` y `--lineage`) permitiría actualizar sin desinstalar desde Android 9; en Android 7 y 8 seguiría sin poder. Sin probar en un teléfono. Decidirlo antes de publicar.

En el teléfono, ver la versión instalada en Ajustes > Aplicaciones > Rinde.

## 2. Android (APK 2.3.0)

Preparar: con la versión anterior instalada, guardar 2 comparaciones ficticias, una lista con 3 productos y elegir el tema oscuro. Anotar qué se ve.

| # | Qué hacer | Qué debe pasar | Simulación | Real |
| --- | --- | --- | --- | --- |
| A1 | Instalar la 2.3.0 encima, sin desinstalar | Android ofrece «Actualizar»; se abre sin pedir los términos otra vez | No aplica | Pendiente |
| A2 | Abrir Historial, Lista y Cuenta | Siguen las 2 comparaciones, la lista y el tema oscuro | No aplica | Pendiente |
| A3 | En Manual, escribir `1,5` y luego `1.5` en precio y cantidad | Ambos se leen como uno y medio; el teclado es numérico con separador | `decimales.spec.ts` | Pendiente (Gboard y teclado del fabricante) |
| A4 | Girar el teléfono con la rotación automática activada | La app se queda en vertical (`orientation` en `app.json`) | Solo la web: `orientacion.spec.ts` comprueba el aviso en horizontal | Pendiente |
| A5 | Activar el modo oscuro del sistema y luego el tema oscuro de Rinde | Textos legibles, sin cajas blancas | `tema-oscuro.spec.ts`, `contraste-oscuro.spec.ts` | Pendiente |
| A6 | TalkBack activado: recorrer Comparar y Manual | Cada botón dice qué hace; se llega al resultado sin ver la pantalla | `accesibilidad-escaner.spec.ts`, `tema-accesibilidad.spec.ts` | Pendiente |
| A7 | Texto del sistema al máximo | Nada se corta ni se superpone | `tema-accesibilidad.spec.ts` | Pendiente |
| A8 | Con la app abierta, modo avión; comparar a mano y guardar | Aviso de «Sin conexión»; lo guardado queda pendiente y no se pierde | `resiliencia.spec.ts`, `plantillas-offline.spec.ts` | Pendiente |
| A9 | Quitar el modo avión | Lo pendiente se sube una sola vez, con la cuenta que lo guardó | `resiliencia.spec.ts`, `servidor-caido.spec.ts` | Pendiente |
| A10 | Cerrar la app a la fuerza en medio de Manual y volver a abrir | Se recupera el borrador | El borrador entre pantallas: `plantillas-offline.spec.ts`; el cierre forzado, sin prueba | Pendiente |
| A11 | Abrir la app desde cero sin internet | Abre y explica que falta conexión | `plantillas-offline.spec.ts` | Pendiente |
| A12 | Leer una foto de etiqueta con la cámara (permiso la primera vez) | Pide permiso una vez; si se niega, explica cómo seguir a mano | Gemini simulado | Pendiente |

## 3. iPhone (app web instalada desde Safari)

Hoy la vía gratuita es la PWA ([iphone.md](iphone.md)). No hay APK ni IPA para iPhone.

| # | Qué hacer | Qué debe pasar | Simulación | Real |
| --- | --- | --- | --- | --- |
| I1 | Safari > Compartir > «Agregar a inicio», abrir desde el ícono | Abre directo en `/app/`, sin barras de Safari | `landing-iphone.spec.ts` (solo el botón) | Pendiente |
| I2 | Guardar 2 comparaciones; publicar la web nueva; volver a abrir | La versión nueva carga y el historial sigue ahí | No (Playwright bloquea el service worker) | Pendiente |
| I3 | Precio con `1,5` y `1.5` en el teclado decimal de iOS | Ambos valen uno y medio | `decimales.spec.ts` (Chromium, no Safari) | Pendiente |
| I4 | Girar con el bloqueo de rotación quitado | En horizontal aparece el aviso de girar, sin tapar la app | `orientacion.spec.ts` (Chromium) | Pendiente |
| I5 | Modo oscuro del sistema y tema oscuro | Legible, sin cajas blancas | `contraste-oscuro.spec.ts` (Chromium) | Pendiente |
| I6 | VoiceOver y texto grande | Igual que A6 y A7 | Chromium | Pendiente |
| I7 | Modo avión con la app ya abierta una vez | Abre sin internet y guarda como pendiente | `plantillas-offline.spec.ts` (sin service worker) | Pendiente |
| I8 | Cerrar desde el selector de apps y volver | Lo guardado sigue | Sin prueba propia | Pendiente |

## 4. Cómo anotar el resultado

Por cada fila: fecha, modelo de teléfono, versión de Android o iOS, «bien» o qué pasó, y una captura si falló. Solo se marca como probado lo que se hizo en el teléfono ([CLAUDE.md](../CLAUDE.md), sección Seguridad). Llevar el resultado a la tabla de [guia-revision.md](guia-revision.md).
