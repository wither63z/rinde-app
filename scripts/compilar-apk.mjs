// Compila la APK release que se publica en la web.
// Entrada: proyecto android/ (npm run apk:preparar) · Proceso: Gradle solo para arm64 y con las
// librerías nativas comprimidas; firma con la clave de Rinde si están sus variables (firmar-apk.mjs) · Salida: APK de ~21 MB (Cloudflare limita cada archivo a 25 MiB).
import { spawnSync } from 'node:child_process'
import { firmarApk } from './firmar-apk.mjs'

const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew'
const args = [
  'assembleRelease',
  '-Pandroid.cmakeVersion=3.31.6',
  '-PreactNativeArchitectures=arm64-v8a',
  '-Pexpo.useLegacyPackaging=true',
]
const r = spawnSync(gradle, args, { cwd: 'android', stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, NODE_ENV: 'production' } })
if (r.error) throw r.error
if (r.status !== 0) process.exit(r.status ?? 1)
firmarApk()
