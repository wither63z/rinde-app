# Migración a Expo SDK 58

La landing sigue en `/` y la app en `/app/`. Expo Router y Metro empaquetan ambas rutas. Android e iOS abren directamente el escáner. El cliente móvil usa Expo DOM para conservar las pantallas React y Tailwind, con cámara y sesión mediante módulos de Expo.

| Área | Ubicación |
| --- | --- |
| Rutas web y móvil | [app/](../app/) |
| Adaptadores móviles y puente DOM | [src/expo/](../src/expo/) |
| Cámara, comparación y Radar | [src/features/scanner/](../src/features/scanner/), [src/pages/](../src/pages/) |
| Clerk, Supabase y Gemini | [Configuración pública](../src/services/configPublica.ts), [Worker](../worker/) |

El esquema de Supabase, las migraciones y el Worker se conservan. El cliente nativo usa el JWT de Clerk y el mismo endpoint de Gemini. El puente de red procesa únicamente las rutas REST del proyecto configurado y el endpoint HTTPS de Gemini.

## Desarrollo y comprobación

- `npm ci` y `npm run dev` abren el sitio con Expo. `npm run build` exporta a `dist/`.
- `npm run test:e2e` exporta una copia con datos simulados y prueba esa compilación en Chrome.
- `npm run apk:preparar` genera el proyecto Android y `npm run apk:compilar` compila la APK release (solo arm64, librerías comprimidas, ~21 MB: Cloudflare limita cada archivo a 25 MiB). No sirve para celulares de 32 bits ni emuladores x86.
- `npm run expo:android` genera e instala una compilación local de desarrollo. Para revisar recursos empaquetados sin Gradle, usa `npm run expo:bundle:android`.

En Windows, si Ninja falla por rutas de más de 260 caracteres, instala CMake 3.31.6 en el SDK de Android, habilita las rutas largas y ejecuta `.\gradlew.bat assembleRelease -Pandroid.cmakeVersion=3.31.6` desde `android/`. [Guía de Expo para Windows](https://docs.expo.dev/troubleshooting/windows-long-paths/)

Copia `.env.example` a `.env.local` y usa las variables `EXPO_PUBLIC_*`. Sin ellas la app funciona en modo demo. La clave de Gemini se configura en el Worker. Las variables `VITE_*` quedan para el servidor de desarrollo anterior, disponible con `npm run dev:vite`.

La sesión de Clerk en un dispositivo físico debe validarse con la aplicación móvil registrada en el Dashboard y los métodos de acceso que use el proyecto. La pantalla nativa de Clerk requiere una compilación de Rinde. La web publicada y las APK previas conservan sus versiones hasta un despliegue de esta rama.
