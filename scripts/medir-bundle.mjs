// Entrada: carpeta exportada (dist por defecto) · Proceso: suma el JavaScript que pide cada página al abrir
// Salida: tabla con el peso exacto, en bytes y comprimido con gzip. Para comparar antes y después de un cambio.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const dir = process.argv[2] ?? 'dist'
const JS = '_expo/static/js/web'
const peso = (ruta) => {
  const datos = readFileSync(join(dir, ruta))
  return { bytes: datos.length, gzip: gzipSync(datos, { level: 9 }).length }
}
const sumar = (rutas) => rutas.map(peso).reduce((a, b) => ({ bytes: a.bytes + b.bytes, gzip: a.gzip + b.gzip }), { bytes: 0, gzip: 0 })

const archivos = readdirSync(join(dir, JS)).filter((f) => f.endsWith('.js'))
console.table(Object.fromEntries(archivos.map((f) => [f.replace(/-[0-9a-f]{32}\.js$/, (h) => ` ${h.slice(1, 7)}`), peso(`${JS}/${f}`)])
  .sort(([, a], [, b]) => b.bytes - a.bytes)))

const paginas = { 'Landing (/)': 'index.html', 'App (/app/)': 'app/index.html' }
const totales = Object.entries(paginas).map(([nombre, html]) => {
  const guiones = [...readFileSync(join(dir, html), 'utf8').matchAll(/<script[^>]*\bsrc="\/([^"]+\.js)"/g)].map(([, ruta]) => ruta)
  return [nombre, sumar(guiones)]
})
console.table(Object.fromEntries([...totales, ['Todo el JS', sumar(archivos.map((f) => `${JS}/${f}`))]]))
