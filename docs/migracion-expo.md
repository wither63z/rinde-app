# Migración a Expo SDK 58

La landing sigue en `/` y la app en `/app/`. Expo Router y Metro empaquetan ambas rutas. Android e iOS abren directamente el escáner. El cliente móvil usa Expo DOM para conservar las pantallas React y Tailwind, con cámara y sesión mediante módulos de Expo.

| Área | Ubicación |
| --- | --- |
| Rutas web y móvil | [app/](../app/) |
| Adaptadores móviles y puente DOM | [src/expo/](../src/expo/) |
| Cámara, comparación y Radar | [src/features/scanner/](../src/features/scanner/), [src/pages/](../src/pages/) |
| Clerk, Supabase y Gemini | [Configuración pública](../src/services/configPublica.ts), [Worker](../worker/) |

El esquema de Supabase, las migraciones y el Worker se conservan. El cliente nativo usa el JWT de Clerk y el mismo endpoint de Gemini. El puente de red procesa únicamente las rutas REST del proyecto configurado y el endpoint HTTPS de Gemini. Para subir fotos desde el celular falta permitir en `src/expo/serviciosNativos.ts` el `POST` a `/storage/v1/object/label-photos/` y convertir `cuerpoBase64` en bytes.

## Peso de la web

Medido el 24/12/2026 con `npm run build` y `node scripts/medir-bundle.mjs`, antes (`e0f66c5`) y después de los recortes. Son bytes exactos; gzip al nivel 9. Cloudflare puede comprimir distinto.

| Archivo | Antes | Después | Antes gzip | Después gzip |
| --- | --- | --- | --- | --- |
| `entry` (React, Expo Router) | 1.129.042 | 937.240 | 296.856 | 249.020 |
| `__common` | 479.358 | 409.151 | 127.803 | 110.483 |
| `ClerkSesion` (bajo demanda) | 359.578 | 359.340 | 83.486 | 83.513 |
| `app` | 125.537 | 128.186 | 35.083 | 36.017 |
| **Abrir la landing `/`** | 1.681.554 | 1.419.424 | 446.566 | 381.406 |
| **Abrir la app `/app/`** | 1.744.341 | 1.484.981 | 463.850 | 399.628 |
| **Todo el JavaScript** | 2.260.717 | 2.000.973 | 594.515 | 530.319 |

- **Duplicados:** los mapas de código no muestran ningún módulo repetido entre landing y app; lo común está en `__common`.
- **Recortes:** `scripts/metro/recortesWeb.cjs` quita piezas de Zod, Expo Router y React Native Web que Rinde no usa. Solo actúa en la web publicada: ni en desarrollo ni en el celular. Si algún día se usa una, falla con un mensaje que dice qué recorte retirar.
- **Al actualizar Expo o Zod:** compila, vuelve a medir y ejecuta `npm run test:e2e`; los recortes dependen de rutas internas de esas librerías.
- **Descartado:** el «tree shaking» experimental de Expo bajaba `entry` a 1.116.842 bytes, pero subía `__common` a unos 523 KB.
- `vite.config.ts` no cambia: solo sirve para desarrollo y no genera la web publicada.

## Desarrollo y comprobación

- `npm ci` y `npm run dev` abren el sitio con Expo. `npm run build` exporta a `dist/`.
- `npm run test:e2e` exporta una copia con datos simulados y prueba esa compilación en Chrome.
- `npm run apk:preparar` genera el proyecto Android y `npm run apk:compilar` compila la APK release (solo arm64, librerías comprimidas, ~21 MB: Cloudflare limita cada archivo a 25 MiB). No sirve para celulares de 32 bits ni emuladores x86.
- `npm run expo:android` genera e instala una compilación local de desarrollo. Para revisar recursos empaquetados sin Gradle, usa `npm run expo:bundle:android`.

En Windows, si Ninja falla por rutas de más de 260 caracteres, instala CMake 3.31.6 en el SDK de Android, habilita las rutas largas y ejecuta `.\gradlew.bat assembleRelease -Pandroid.cmakeVersion=3.31.6` desde `android/`. [Guía de Expo para Windows](https://docs.expo.dev/troubleshooting/windows-long-paths/)

Copia `.env.example` a `.env.local` y usa las variables `EXPO_PUBLIC_*`. Sin ellas la app funciona en modo demo. La clave de Gemini se configura en el Worker. Las variables `VITE_*` quedan para el servidor de desarrollo anterior, disponible con `npm run dev:vite`.

La sesión de Clerk en un dispositivo físico debe validarse con la aplicación móvil registrada en el Dashboard y los métodos de acceso que use el proyecto. La pantalla nativa de Clerk requiere una compilación de Rinde. La web publicada y las APK previas conservan sus versiones hasta un despliegue de esta rama.
