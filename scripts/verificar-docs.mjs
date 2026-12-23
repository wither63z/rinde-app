// Entrada: docs/, README, CLAUDE y DESIGN · Proceso: comprueba que los enlaces a archivos existan y que cada
// archivo de src/ aparezca en docs/mapa-del-codigo.md · Salida: error con lo que quedó desactualizado.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../', import.meta.url))
const leer = (ruta) => readFileSync(join(RAIZ, ruta), 'utf8')
const errores = []

const documentos = ['README.md', 'CLAUDE.md', 'DESIGN.md', ...readdirSync(join(RAIZ, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)]
for (const doc of documentos) {
  for (const [, destino] of leer(doc).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)) {
    if (!existsSync(join(RAIZ, dirname(doc), destino))) errores.push(`${doc} enlaza a algo que no existe: ${destino}`)
  }
}

const nombrados = new Set([...leer('docs/mapa-del-codigo.md').matchAll(/`([^`]+)`/g)].map(([, n]) => basename(n).replace(/\.tsx?$/, '')))
const enSrc = readdirSync(join(RAIZ, 'src'), { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f))
for (const f of enSrc) {
  if (!nombrados.has(basename(f.replaceAll('\\', '/')).replace(/\.tsx?$/, ''))) errores.push(`Falta en docs/mapa-del-codigo.md: src/${f}`)
}

if (errores.length) {
  console.error(`Documentación por actualizar:\n  ${errores.join('\n  ')}`)
  process.exitCode = 1
} else {
  console.log(`OK: ${documentos.length} documentos con enlaces válidos y ${enSrc.length} archivos en el mapa.`)
}
