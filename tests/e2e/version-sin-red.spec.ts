import { expect, test, type Page } from '@playwright/test'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Actualización web A → B con el service worker real: una pestaña queda en A y la red se cae justo después
 * de llegar el HTML de B. Servidor local propio (no producción); B es A con otros nombres de archivo, como
 * en una publicación nueva. Datos 100 % ficticios.
 */
const A = resolve('dist-expo')
const PUERTO = 4177
const ORIGEN = `http://127.0.0.1:${PUERTO}`
const TIPOS: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.ttf': 'font/ttf' }

let B = ''
let servidor: Server
const estado = { dir: A, red: 'bien' as 'bien' | 'caida' | 'cae tras el html' }

/** B: los JS de esta exportación con otro nombre (otro hash), referencias actualizadas y su propio sw.js. */
function crearVersionB(): string {
  const dir = mkdtempSync(join(tmpdir(), 'rinde-b-'))
  cpSync(A, dir, { recursive: true })
  const carpeta = join(dir, '_expo', 'static', 'js', 'web')
  const nombres = readdirSync(carpeta).filter((f) => f.endsWith('.js'))
  for (const n of nombres) renameSync(join(carpeta, n), join(carpeta, n.replace(/\.js$/, '-b.js')))
  const textos = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(html|js)$/.test(f) && f !== 'sw.js')
  for (const f of textos) {
    const ruta = join(dir, f)
    let texto = readFileSync(ruta, 'utf8')
    for (const n of nombres) texto = texto.replaceAll(n, n.replace(/\.js$/, '-b.js'))
    writeFileSync(ruta, texto)
  }
  const r = spawnSync(process.execPath, ['--input-type=module', '-e',
    `const m = await import(${JSON.stringify(pathToFileURL(resolve('scripts/instalable.mjs')).href)}); m.prepararInstalacion(${JSON.stringify(dir)})`])
  if (r.status !== 0) throw new Error(String(r.stderr))
  return dir
}

function archivo(dir: string, ruta: string): string | null {
  const relativa = ruta === '/' ? 'index.html' : ruta.endsWith('/') ? `${ruta.slice(1)}index.html` : ruta.slice(1)
  const completa = join(dir, relativa)
  return completa.startsWith(dir) && existsSync(completa) && statSync(completa).isFile() ? completa : null
}

test.use({ serviceWorkers: 'allow' })

test.beforeAll(async () => {
  test.skip(!existsSync(join(A, 'sw.js')), 'Falta la exportación de pruebas (dist-expo)')
  B = crearVersionB()
  servidor = createServer((pedido, respuesta) => {
    // «Se cae la red»: la conexión se corta sin respuesta, como un fetch que falla.
    if (estado.red === 'caida') return void pedido.socket.destroy()
    const ruta = new URL(pedido.url ?? '/', ORIGEN).pathname
    const encontrado = archivo(estado.dir, ruta)
    if (!encontrado) return void respuesta.writeHead(404).end()
    const tipo = TIPOS[extname(encontrado)] ?? 'application/octet-stream'
    if (tipo === 'text/html' && estado.red === 'cae tras el html') estado.red = 'caida'
    respuesta.writeHead(200, { 'content-type': tipo, 'cache-control': 'no-cache' }).end(readFileSync(encontrado))
  })
  await new Promise<void>((listo) => servidor.listen(PUERTO, '127.0.0.1', listo))
})

test.afterAll(async () => {
  await new Promise((listo) => servidor?.close(listo))
  if (B) rmSync(B, { recursive: true, force: true })
})

const duelo = {
  id: 'demo-version', created_at: '2026-12-20T10:00:00.000Z', unit: 'g', winner: 'B', savings_percent: 20, source: 'manual', category: 'despensa',
  product_a: { product_name: 'Avena Demo Versión', price: 1.5, quantity: 500, unit: 'g' },
  product_b: { product_name: 'Avena Otra Demo', price: 2.4, quantity: 1000, unit: 'g' },
}

async function abrirControlada(page: Page) {
  await page.goto(`${ORIGEN}/app/`)
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
}

async function verHistorial(page: Page) {
  await page.getByRole('navigation').getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.getByRole('button', { name: 'Ver historial', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Historial de comparaciones' })).toContainText('Avena Demo Versión')
}

test('A → B con una pestaña en A y la red caída tras el HTML nuevo: abre entera, con historial y sin red', async ({ context }) => {
  const vieja = await context.newPage()
  await vieja.goto(`${ORIGEN}/app/`)
  await vieja.evaluate((d) => {
    localStorage.setItem('rinde:terminos', '1.0')
    localStorage.setItem('rinde:onboarding:v1', JSON.stringify({ visto: true }))
    localStorage.setItem('rinde:mock:v1', JSON.stringify({ scans: [d], alerts: [] }))
  }, duelo)
  await abrirControlada(vieja)
  await verHistorial(vieja)
  // Una comparación a medias en la pestaña vieja: nada debe recargarla.
  await vieja.evaluate(() => { (window as unknown as { marca: string }).marca = 'sin recargar' })

  const errores: string[] = []
  const nueva = await context.newPage()
  nueva.on('pageerror', (e) => errores.push(e.message))
  estado.dir = B
  estado.red = 'cae tras el html'
  await nueva.goto(`${ORIGEN}/app/`)
  await expect(nueva.getByRole('navigation').getByRole('button', { name: 'Cuenta', exact: true })).toBeVisible({ timeout: 15_000 })
  await verHistorial(nueva)
  expect(errores).toEqual([])
  expect(await vieja.evaluate(() => (window as unknown as { marca?: string }).marca)).toBe('sin recargar')

  // Todo cerrado y sin internet: Rinde vuelve a abrir con el historial.
  await vieja.close()
  await nueva.close()
  estado.red = 'caida'
  const sinRed = await context.newPage()
  await sinRed.goto(`${ORIGEN}/app/`)
  await verHistorial(sinRed)
})

test('la landing muestra lo recién publicado al recargar, y sin red abre la copia guardada', async ({ page }) => {
  estado.dir = A
  estado.red = 'bien'
  // La copia sin internet se instala después de aceptar los términos.
  await page.addInitScript(() => localStorage.setItem('rinde:terminos', '1.0'))
  await abrirControlada(page)
  const archivosB = page.locator('script[src$="-b.js"]')
  await page.goto(`${ORIGEN}/`)
  await expect(archivosB).toHaveCount(0)

  estado.dir = B
  await page.reload()
  await expect(archivosB).not.toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Míralo en video' })).toBeAttached()

  estado.red = 'caida'
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
