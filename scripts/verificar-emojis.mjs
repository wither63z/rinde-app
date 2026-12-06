// Regla de DESIGN.md: la interfaz (src/ y landing/) no usa emojis ni flechas/avisos Unicode como iconos.
// Se ignoran los comentarios; falla con la lista de líneas a corregir.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const PROHIBIDO = /[\p{Extended_Pictographic}\u{FE0F}\u{2190}-\u{21FF}\u{2713}\u{2714}\u{2717}\u{2718}]/u
const archivos = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? archivos(p) : /\.(tsx|html)$/.test(f) ? [p] : []
  })
const sinComentarios = (s) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const fallos = [...archivos('src'), ...archivos('landing')].flatMap((f) =>
  sinComentarios(readFileSync(f, 'utf8'))
    .split('\n')
    .filter((l) => PROHIBIDO.test(l))
    .map((l) => `${f}: ${l.trim().slice(0, 120)}`),
)
if (fallos.length) {
  console.error(`Emojis o símbolos Unicode como icono (usa lucide-react o src/components/illustrations):\n${fallos.join('\n')}`)
  process.exit(1)
}
console.log('OK: sin emojis en la interfaz.')
