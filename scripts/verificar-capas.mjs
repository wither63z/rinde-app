// Entrada: código de src/, landing/, worker/ y server/ · Proceso: lee los imports y los compara con las
// reglas de docs/arquitectura.md · Salida: error si una capa usa otra de más arriba, si una función
// (features/) importa a otra, si alguien se salta el repositorio o si hay un ciclo al ejecutar.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../', import.meta.url))
const NIVEL = { schemas: 0, types: 0, lib: 1, data: 1, services: 2, contextos: 3, components: 4, features: 5, pages: 6 }
/** Lo que pueden usar de src/ los proyectos vecinos: solo partes sin estado ni red. */
const VECINOS = {
  landing: /^src\/(schemas|types|lib|data)\/|^src\/components\/rindi\/AvatarRindi\./,
  worker: /^src\/(schemas|types|lib)\/|^server\//,
  server: /^src\/(schemas|types|lib)\//,
}
/** Únicos archivos que hablan con Supabase sin pasar por obtenerRepositorio(): sesión, perfil y rol. */
const USAN_SUPABASE = new Set([
  'src/App.tsx', 'src/expo/ContenidoNativo.tsx', 'src/features/sesion/ClerkSesion.tsx',
  'src/pages/AccountPage.tsx', 'src/services/repositorio.ts',
])

function* archivos(dir) {
  for (const e of readdirSync(join(RAIZ, dir), { withFileTypes: true })) {
    const ruta = `${dir}/${e.name}`
    if (e.isDirectory()) yield* archivos(ruta)
    else if (/\.tsx?$/.test(e.name) && !/\.(test|d)\.tsx?$/.test(e.name)) yield ruta
  }
}

const esArchivo = (r) => existsSync(join(RAIZ, r)) && statSync(join(RAIZ, r)).isFile()

function resolver(desde, destino) {
  if (!destino.startsWith('.')) return null
  const base = normalize(join(dirname(desde), destino)).replaceAll('\\', '/')
  return ['', '.ts', '.tsx', '.native.tsx', '/index.ts', '/index.tsx'].map((x) => base + x).find(esArchivo) ?? null
}

const IMPORT = /(?:^|\n)\s*(?:import|export)\s+(type\s+)?(?:[^;'"]*?\sfrom\s*)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]/g
const grafo = new Map()
const errores = []

for (const f of ['src', 'landing/src', 'worker/src', 'server'].flatMap((d) => [...archivos(d)])) {
  const alEjecutar = []
  for (const [, tipo, estatico, diferido] of readFileSync(join(RAIZ, f), 'utf8').matchAll(IMPORT)) {
    const destino = resolver(f, estatico ?? diferido)
    if (!destino) continue
    if (!tipo && estatico) alEjecutar.push(destino)
    revisar(f, destino)
  }
  grafo.set(f, alEjecutar)
}

function revisar(f, destino) {
  const [zona, capa, funcion] = f.split('/')
  const [zonaDestino, capaDestino, funcionDestino] = destino.split('/')
  if (zona !== 'src') {
    if (zona !== zonaDestino && !VECINOS[zona].test(destino)) errores.push(`${f} no puede usar ${destino}`)
    return
  }
  // app.json es metadato de la app, no otro proyecto; solo la configuración pública lo lee.
  if (f === 'src/services/configPublica.ts' && destino === 'app.json') return
  if (zonaDestino !== 'src') return void errores.push(`${f} no puede usar ${destino}: src/ no depende de otros proyectos`)
  if (destino === 'src/services/supabaseClient.ts' && !USAN_SUPABASE.has(f)) errores.push(`${f} usa Supabase directo: pasa por obtenerRepositorio()`)
  // src/App.tsx, src/main.tsx y src/expo/ están arriba de todo: pueden usar cualquier capa.
  if (!(capa in NIVEL)) return
  if (!(capaDestino in NIVEL) || NIVEL[capaDestino] > NIVEL[capa]) errores.push(`${f} (${capa}) usa una capa superior: ${destino}`)
  if (capa === 'features' && capaDestino === 'features' && funcion !== funcionDestino) errores.push(`${f} importa otra función: ${destino}. Lo compartido va en services/ o components/`)
}

/** Recorre los imports que se ejecutan (sin tipos ni import()) y devuelve el primer ciclo. */
function buscarCiclo() {
  const listo = new Set()
  const visitar = (f, camino) => {
    if (camino.includes(f)) return [...camino.slice(camino.indexOf(f)), f]
    if (listo.has(f)) return null
    for (const d of grafo.get(f) ?? []) {
      const ciclo = visitar(d, [...camino, f])
      if (ciclo) return ciclo
    }
    listo.add(f)
    return null
  }
  for (const f of grafo.keys()) {
    const ciclo = visitar(f, [])
    if (ciclo) return ciclo
  }
  return null
}

const ciclo = buscarCiclo()
if (ciclo) errores.push(`Ciclo de imports: ${ciclo.join(' → ')}`)
if (errores.length) {
  console.error(`Dependencias que rompen docs/arquitectura.md:\n  ${errores.join('\n  ')}`)
  process.exitCode = 1
} else {
  console.log(`OK: ${grafo.size} archivos respetan las capas y no hay ciclos.`)
}
