// Entrada: archivos .ts/.tsx/.sql en src/ y supabase/ · Proceso: cuenta líneas · Salida: error si alguno supera el máximo.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const MAX = 150
const ROOTS = ['src', 'landing', 'worker', 'server'].filter((r) => existsSync(r))
const EXT = new Set(['.ts', '.tsx'])

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* walk(path)
    else if (EXT.has(extname(name))) yield path
  }
}

const offenders = []
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const lines = readFileSync(file, 'utf8').split('\n').length
    if (lines > MAX) offenders.push(`${file}: ${lines} líneas`)
  }
}

if (offenders.length) {
  console.error(`Archivos con más de ${MAX} líneas:\n  ` + offenders.join('\n  '))
  process.exit(1)
}
console.log(`OK: ningún archivo de ${ROOTS.join(', ')} supera ${MAX} líneas`)
