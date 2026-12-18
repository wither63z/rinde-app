// Compila la APK release que se publica en la web.
// Entrada: proyecto android/ (npm run apk:preparar) · Proceso: Gradle solo para arm64 y con las
// librerías nativas comprimidas · Salida: APK de ~21 MB (Cloudflare limita cada archivo a 25 MiB).
import { spawnSync } from 'node:child_process'

const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew'
const args = [
  'assembleRelease',
  '-Pandroid.cmakeVersion=3.31.6',
  '-PreactNativeArchitectures=arm64-v8a',
  '-Pexpo.useLegacyPackaging=true',
]
const r = spawnSync(gradle, args, { cwd: 'android', stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, NODE_ENV: 'production' } })
process.exit(r.status ?? 1)
