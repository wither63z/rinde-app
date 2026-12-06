// Copia el APK de prueba compilado (android/…/app-debug.apk) a dist/descargas para publicarlo con la web.
// El APK no se guarda en git. Si no existe, avisa y la landing mostrará el enlace roto: compílalo antes.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'

const origen = 'android/app/build/outputs/apk/debug/app-debug.apk'
if (!existsSync(origen)) {
  console.error(`No existe ${origen}. Ejecuta: npx cap sync android && cd android && ./gradlew assembleDebug`)
  process.exit(1)
}
mkdirSync('dist/descargas', { recursive: true })
copyFileSync(origen, 'dist/descargas/rinde-prueba.apk')
console.log('APK copiado a dist/descargas/rinde-prueba.apk')
