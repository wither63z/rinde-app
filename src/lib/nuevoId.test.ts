import { afterEach, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { nuevoId } from './nuevoId'

afterEach(() => vi.unstubAllGlobals())

it('sin randomUUID también genera UUID válidos y distintos', () => {
  const real = crypto
  vi.stubGlobal('crypto', { getRandomValues: (b: Uint8Array<ArrayBuffer>) => real.getRandomValues(b) })
  const ids = Array.from({ length: 50 }, nuevoId)
  expect(new Set(ids).size).toBe(50)
  for (const id of ids) expect(z.uuidv4().safeParse(id).success).toBe(true)
})
