# Publicar Rinde

Orden: servidor de Gemini, web y, al final, la APK. La web nueva funciona con el servidor anterior, pero sin el cupo de IA restante.

## Antes de empezar

- Rama `main` al día y Node.js 24. `npm ci`.
- Sesión en la cuenta de Cloudflare de Rinde, la del dominio `rinde-ec.workers.dev`. `npx wrangler whoami` muestra la cuenta. Con otra cuenta se crearía un sitio nuevo en otra dirección.
- Base de datos: migraciones `0001` a `0010` aplicadas (la última, el 22/12/2026).
- `.env.production` solo contiene claves publicables. No crear `.env.production.local`: tendría prioridad.
- Leer los pendientes de [términos y privacidad](terminos-revision.md): la app muestra ese texto como borrador.

```bash
npx wrangler login
npm run check
```

## 1. Servidor de Gemini

Los secretos ya están en Cloudflare y se conservan.

```bash
npx wrangler deploy --cwd worker
```

## 2. Web (landing, app y versión de PC)

Compila, conserva la APK que ya está publicada y sube todo.

```bash
npm run deploy:web
```

## 3. APK nueva

Subir `version` y `versionCode` en `app.json` en cada versión. `main` está en 2.3.0 (2).

**Para la web** (solo arm64, menos de 25 MiB; necesita Android SDK y Java 21):

```bash
npm run apk:preparar
npm run apk:compilar
```

Antes de publicarla, comprobar que se instala encima de la publicada: mismo paquete, misma firma y `versionCode` mayor. Si la firma no coincide, **no publicarla**: Android la rechaza y desinstalar borra los datos guardados en el teléfono.

```bash
apksigner verify --print-certs android/app/build/outputs/apk/release/app-release.apk
aapt2 dump badging android/app/build/outputs/apk/release/app-release.apk | head -1
```

Probarla en un celular con la [lista de prueba física](prueba-fisica.md). Después:

```bash
npm run build
node scripts/copiar-apk.mjs --nueva
npx wrangler deploy -c wrangler.web.toml
```

**Para GitHub Releases:** al subir la etiqueta, `publicar.yml` compila y publica su propia APK, para todos los procesadores y más pesada. Antes, confirmar que `version` en `app.json` es la de la etiqueta: las APK de v2.0.0, v2.1.0 y v2.2.0 dicen 2.0.0 por dentro.

```bash
git tag v2.3.0
git push origin v2.3.0
```

## Firma propia de la APK

Sin configurar nada, la APK sale con la firma de depuración, como hasta ahora. Con estas cuatro variables, `scripts/firmar-apk.mjs` la firma con la clave de Rinde y comprueba la firma. Si falta alguna de las cuatro, se detiene.

| Secreto de GitHub Actions | Contenido |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | El archivo de claves en base64 |
| `ANDROID_KEYSTORE_PASS` | Contraseña del archivo |
| `ANDROID_KEY_ALIAS` | Nombre de la clave, por ejemplo `rinde` |
| `ANDROID_KEY_PASS` | Contraseña de la clave |

Crear la clave una sola vez, fuera del repositorio. `keytool` pide las contraseñas:

```bash
keytool -genkeypair -v -keystore rinde.keystore -alias rinde -keyalg RSA -keysize 4096 -validity 10000
base64 -w 0 rinde.keystore > rinde.keystore.txt
```

Copiar los valores en GitHub: Settings, Secrets and variables, Actions. Borrar el `.txt` y guardar el archivo y las contraseñas en dos lugares seguros: **si se pierden, no se podrá actualizar la app instalada**.

**El primer cambio de firma obliga a desinstalar** la APK anterior, y eso borra lo guardado en el teléfono. Avisarlo en las notas de esa versión y pedir que inicien sesión y suban lo pendiente antes. Las APK de la web y de Releases deben usar la misma clave.

## Comprobar

- <https://rinde.rinde-ec.workers.dev/?tema=blanco>, y también `cielo`, `turquesa` y `mandarina`.
- `/app/`: aceptar los términos, comparar a mano, leer una foto con sesión iniciada, guardar y borrar una comparación.
- En un celular: girar la pantalla y abrir sin internet después de la primera visita.
- La descarga de la APK desde la landing.
