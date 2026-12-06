import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_LINES = 150
const ROOT = fileURLToPath(new URL('../', import.meta.url))
const EXTENSIONS = new Set([
  '.bat', '.gradle', '.css', '.html', '.java', '.js', '.jsx', '.json', '.kt',
  '.md', '.mjs', '.properties', '.ps1', '.sh', '.sql', '.svg', '.toml',
  '.ts', '.tsx', '.xml', '.yaml', '.yml',
])
const NAMED_SOURCES = new Set(['.env.example', '.gitattributes', '.gitignore', 'CODEOWNERS', 'Dockerfile', 'Makefile'])
const GENERATED_DIRS = new Set([
  '.git', '.gradle', '.idea', '.wrangler', 'build', 'coverage', 'dist', 'dist-ssr',
  'node_modules', 'playwright-report', 'test-results',
])
const GENERATED_PATHS = new Set([
  'package-lock.json',
  'android/gradlew',
  'android/gradlew.bat',
  'android/capacitor-cordova-android-plugins',
  'android/app/src/main/assets/public',
  'android/app/src/main/assets/capacitor.config.json',
  'android/app/src/main/assets/capacitor.plugins.json',
  'android/app/src/main/res/xml/config.xml',
])

function* sourceFiles(relativeDir = '') {
  const entries = readdirSync(join(ROOT, relativeDir), { withFileTypes: true })
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const relative = relativeDir ? `${relativeDir}/${entry.name}` : entry.name
    if (GENERATED_PATHS.has(relative)) continue
    if (entry.isDirectory() && !GENERATED_DIRS.has(entry.name)) {
      yield* sourceFiles(relative)
    } else if (entry.isFile() && (NAMED_SOURCES.has(entry.name) || EXTENSIONS.has(extname(entry.name)))) {
      yield relative
    }
  }
}

function countLines(text) {
  if (!text.length) return 0
  const lines = text.split(/\r\n|\r|\n/)
  return lines.length - Number(lines.at(-1) === '')
}

let checked = 0
const offenders = []
for (const path of sourceFiles()) {
  const lines = countLines(readFileSync(join(ROOT, path), 'utf8'))
  checked++
  if (lines > MAX_LINES) offenders.push(`${path}: ${lines} líneas`)
}

if (offenders.length) {
  console.error(`Archivos con más de ${MAX_LINES} líneas:\n  ${offenders.join('\n  ')}`)
  process.exitCode = 1
} else {
  console.log(`OK: ${checked} archivos de código, configuración y documentación tienen hasta ${MAX_LINES} líneas.`)
}
