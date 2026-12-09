// Copia el APK compilado (android/…/app-release.apk) a dist/descargas para publicarlo con la web.
// El APK no se guarda en git. Si no existe, avisa y la landing mostrará el enlace roto: compílalo antes.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'

const origen = 'android/app/build/outputs/apk/release/app-release.apk'
if (!existsSync(origen)) {
  console.error(`No existe ${origen}. Ejecuta: npm run apk:preparar && cd android && ./gradlew assembleRelease`)
  process.exit(1)
}
mkdirSync('dist/descargas', { recursive: true })
copyFileSync(origen, 'dist/descargas/Rinde.apk')
console.log('APK copiado a dist/descargas/Rinde.apk')
