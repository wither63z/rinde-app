import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Entrada: carpeta exportada por Expo · Proceso: lista cerrada de recursos públicos (páginas, JS, CSS,
 * fuentes, íconos) y versión por contenido · Salida: dist/sw.js listo para precargar esa versión.
 */
export function prepararInstalacion(dir) {
  // Sin estas dos páginas la app no abre sin conexión: es mejor que falle la compilación.
  for (const pagina of ['index.html', 'app/index.html']) {
    if (!existsSync(join(dir, pagina))) throw new Error(`Falta ${pagina} en ${dir}: no se puede preparar el uso sin conexión`)
  }
  const fijos = ['index.html', 'app/index.html', ...['manifest.webmanifest', 'favicon.ico'].filter((r) => existsSync(join(dir, r)))]
  const estaticos = readdirSync(dir, { recursive: true }).map((r) => r.replaceAll('\\', '/'))
    .filter((r) => /^(?:_expo\/static|assets|icons|fonts)\/.*\.(js|css|woff2?|png|svg|ttf|wasm)$/.test(r)).sort()
  const archivos = [...fijos, ...estaticos]
  const plantilla = readFileSync(new URL('./sw-plantilla.js', import.meta.url), 'utf8')
  const hash = createHash('sha256').update(plantilla)
  for (const r of archivos) hash.update(r).update(readFileSync(join(dir, r)))
  const urls = archivos.map((r) => (r === 'index.html' ? '/' : r === 'app/index.html' ? '/app/' : `/${r}`))
  writeFileSync(join(dir, 'sw.js'), plantilla.replace('__VERSION__', hash.digest('hex').slice(0, 16)).replace('__RECURSOS__', JSON.stringify(urls)))
  return urls.length
}
