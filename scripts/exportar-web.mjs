import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const output = process.argv.includes('--pruebas') ? 'dist-expo' : 'dist'
const expo = createRequire(import.meta.url).resolve('expo/bin/cli')
const result = spawnSync(process.execPath, [expo, 'export', '--platform', 'web', '--output-dir', output], { stdio: 'inherit' })
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status ?? 1)

// Conservar la URL /app/ que usan la landing y los enlaces ya publicados.
mkdirSync(join(output, 'app'), { recursive: true })
copyFileSync(join(output, 'app.html'), join(output, 'app', 'index.html'))
