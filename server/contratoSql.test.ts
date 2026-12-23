import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { ALERT_STATUSES, ALERT_TYPES, CATEGORIES, UNITS } from '../src/schemas/rinde.schemas.ts'

/**
 * Los valores permitidos están en el código y en la base de datos. Si se agrega uno solo aquí, la app lo
 * aceptaría y Supabase lo rechazaría: esta prueba avisa antes. Vale la última migración que menciona la columna.
 */
const carpeta = new URL('../supabase/migrations/', import.meta.url)
const sql = readdirSync(carpeta).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, carpeta), 'utf8')).join('\n')

function permitidosEnSql(columna: string): string[] {
  const listas = [...sql.matchAll(new RegExp(`check \\(${columna} in \\(([^)]*)\\)`, 'g'))]
  return [...(listas.at(-1)?.[1] ?? '').matchAll(/'([^']*)'/g)].map((m) => m[1] ?? '').sort()
}

it.each([['category', CATEGORIES], ['unit', UNITS], ['alert_type', ALERT_TYPES], ['status', ALERT_STATUSES]] as const)(
  'la base de datos admite los mismos valores de %s que el código', (columna, valores) => {
    expect(permitidosEnSql(columna)).toEqual([...valores].sort())
  })
