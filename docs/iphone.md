# Rinde en iPhone: opciones reales (20/12/2026)

Fuentes: documentación oficial de Expo (EAS Build, Expo Go, EAS Update, firma de apps) y de Apple. Lo marcado «sin verificar» no se probó en un iPhone físico.

## Comparativa

| Vía | Costo | ¿Mac? | Cuenta Apple | Membresía 99 USD/año | ¿Sin la PC? | Hápticos | Cámara | Offline | Duración | Actualizaciones | Dificultad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **PWA desde Safari** (hecho) | 0 | No | No | No | Sí | Solo un toque simple (truco de `input switch`, iOS 18+) | Sí, por selector de foto | Sí (service worker) | Permanente | Al abrir con red; entra al cerrar la app | Baja |
| **Expo Go + Metro (QR)** | 0 | No | No (cuenta Expo gratis) | No | **No**: Metro corre en la PC, misma Wi-Fi o túnel | Sí, nativos (expo-haptics) | Sí | Parcial | Mientras la PC esté encendida | Al recargar | Media |
| **Expo Go + EAS Update** | 0 (plan gratis de Expo) | No | No | No | Sí, tras publicar la actualización | Sí, nativos | Sí | Sin verificar | Mientras Expo Go soporte el SDK del proyecto | `eas update` | Media |
| **IPA con EAS Build** | 99 USD/año | No (compila en la nube) | Sí | **Sí** | Sí | Sí | Sí | Sí | 1 año (ad hoc) | Nueva build o EAS Update | Media |
| **TestFlight** | 99 USD/año | No | Sí | Sí | Sí | Sí | Sí | Sí | 90 días por build | Nueva build | Baja para el usuario |
| **App Store** | 99 USD/año | No | Sí | Sí | Sí | Sí | Sí | Sí | Permanente | Revisión de Apple | Muy baja |
| **AltStore / Sideloadly** (no instalado) | 0 | No (Windows con iTunes e iCloud) | Sí, gratuita | No | **No**: hay que re-firmar cada 7 días con la PC | Sí | Sí | Sí | 7 días; máx. 3 apps | Manual | Alta |

Notas:
- **EAS Build no puede firmar una IPA para iPhone con una cuenta gratuita**: Expo exige una cuenta de Apple Developer de pago para credenciales de dispositivo. Sin pago, solo hay build para el simulador (que requiere Mac para abrirlo).
- **AltStore/Sideloadly** necesitan una IPA ya compilada (que hoy tampoco tenemos sin Mac o sin pago), piden la contraseña del Apple ID a una herramienta de terceros y la app deja de abrir a los 7 días si no se re-firma. No se instalaron.
- La PWA **no es una app nativa**: no hay hápticos de Taptic Engine completos ni lectura de cámara en vivo, pero abre con ícono propio, directo en `/app/` y sin internet.

## Recomendación

1. **Hoy, gratis:** PWA desde Safari (botón «Instalar en iPhone» del landing).
2. **Para probar hápticos y cámara nativos sin pagar:** Expo Go. Con `npm run expo:dev` y el QR depende de la PC y de la misma Wi-Fi; con `eas update` (requiere iniciar sesión en Expo, gratis) queda independiente. Comprobar antes que Expo Go de la App Store soporte el SDK 58.
3. **App nativa independiente:** pagar la membresía y usar `eas build -p ios --profile preview` (interna) o `production` + TestFlight. `eas.json` y `app.json` ya están listos.

## Configuración lista

- `app.json`: `ios.bundleIdentifier = app.rinde.scanner`, `buildNumber = 1`, textos de permiso de cámara y fotos, `ITSAppUsesNonExemptEncryption = false`; `android.versionCode = 2`.
- `eas.json`: perfiles `development` (cliente de desarrollo, APK), `preview` (interna: APK e IPA ad hoc), `production` (AAB y App Store).
- Landing: `ENLACES.iphone` en `landing/src/config.ts`. Al tener un enlace de TestFlight o App Store, ponerlo ahí y el botón lleva directo, sin rediseñar.
