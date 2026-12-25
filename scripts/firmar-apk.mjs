// Firma la APK release con el almacén de claves propio de Rinde.
// Entrada: APK compilada (Gradle la firma con la clave de depuración) y ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASS,
// ANDROID_KEY_ALIAS y ANDROID_KEY_PASS · Proceso: apksigner reemplaza la firma y la comprueba
// Salida: la misma APK firmada. Sin las cuatro variables no la toca; si falta solo alguna, se detiene.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export const APK_RELEASE = 'android/app/build/outputs/apk/release/app-release.apk'
const VARIABLES = ['ANDROID_KEYSTORE_BASE64', 'ANDROID_KEYSTORE_PASS', 'ANDROID_KEY_ALIAS', 'ANDROID_KEY_PASS']

/** apksigner.jar de la versión más nueva de build-tools instalada. */
function buscarApksigner() {
  const local = process.platform === 'win32' ? process.env.LOCALAPPDATA : homedir()
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || join(local ?? '', 'Android', 'Sdk')
  const carpeta = join(sdk, 'build-tools')
  const versiones = existsSync(carpeta) ? readdirSync(carpeta) : []
  const jar = versiones.sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
    .map((v) => join(carpeta, v, 'lib', 'apksigner.jar')).find((ruta) => existsSync(ruta))
  if (!jar) throw new Error(`No se encontró apksigner en ${carpeta}. Define ANDROID_HOME.`)
  return jar
}

function apksigner(jar, args) {
  // En Windows es común que JAVA_HOME se haya guardado con comillas.
  const jdk = process.env.JAVA_HOME?.replaceAll('"', '').trim()
  const java = jdk ? join(jdk, 'bin', 'java') : 'java'
  const r = spawnSync(java, ['-jar', jar, ...args], { stdio: 'inherit' })
  if (r.error) throw r.error
  if (r.status !== 0) throw new Error(`apksigner ${args[0]} terminó con error ${r.status}`)
}

/** Devuelve true si quedó con la firma de Rinde y false si conserva la de depuración. */
export function firmarApk(apk = APK_RELEASE) {
  const faltan = VARIABLES.filter((nombre) => !process.env[nombre])
  if (faltan.length === VARIABLES.length) {
    console.warn('Sin claves de firma: la APK conserva la firma de depuración.')
    return false
  }
  // Publicar con otra firma sin avisar impediría actualizar: mejor detenerse.
  if (faltan.length) throw new Error(`Firma incompleta. Falta: ${faltan.join(', ')}`)
  if (!existsSync(apk)) throw new Error(`No existe ${apk}: compila la APK primero`)

  const carpeta = mkdtempSync(join(tmpdir(), 'rinde-firma-'))
  try {
    const almacen = join(carpeta, 'rinde.keystore')
    writeFileSync(almacen, Buffer.from(process.env.ANDROID_KEYSTORE_BASE64, 'base64'), { mode: 0o600 })
    const jar = buscarApksigner()
    // Las contraseñas van por variable (env:), no como argumento: los argumentos los ve cualquier proceso.
    apksigner(jar, ['sign', '--ks', almacen, '--ks-key-alias', process.env.ANDROID_KEY_ALIAS,
      '--ks-pass', 'env:ANDROID_KEYSTORE_PASS', '--key-pass', 'env:ANDROID_KEY_PASS', apk])
    apksigner(jar, ['verify', '--print-certs', apk])
  } finally {
    rmSync(carpeta, { recursive: true, force: true })
  }
  console.log('APK firmada con la clave de Rinde.')
  return true
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    firmarApk(process.argv[2])
  } catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}
