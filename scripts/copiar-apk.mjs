// Pone la APK en dist/descargas/Rinde.apk para publicarla con la web.
// Entrada: APK release local (android/…/app-release.apk) · Proceso: si no existe, conserva la APK ya
// publicada en la web (no se reemplaza hasta tener una compilación Android verificada) · Salida: dist/descargas/Rinde.apk.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'

const local = 'android/app/build/outputs/apk/release/app-release.apk'
const publicada = 'https://rinde.rinde-ec.workers.dev/descargas/Rinde.apk'
const destino = 'dist/descargas/Rinde.apk'
mkdirSync('dist/descargas', { recursive: true })

if (existsSync(local) && process.argv.includes('--nueva')) {
  copyFileSync(local, destino)
  console.log(`APK nueva copiada desde ${local}`)
} else {
  const r = await fetch(publicada)
  const apk = Buffer.from(await r.arrayBuffer())
  // Un APK es un ZIP: debe empezar por «PK».
  if (!r.ok || apk.subarray(0, 2).toString() !== 'PK') {
    console.error(`No se pudo conservar la APK publicada (${r.status}). Compílala y usa --nueva.`)
    process.exit(1)
  }
  writeFileSync(destino, apk)
  console.log(`APK publicada conservada (${(apk.length / 1e6).toFixed(1)} MB)`)
}
