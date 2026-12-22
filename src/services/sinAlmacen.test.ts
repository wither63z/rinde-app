import { afterEach, expect, it, vi } from 'vitest'
import { crearRepositorioMock } from './repositorioMock'
import { leerVisitaRadar, marcarRadarLeido } from './visitaRadar'

afterEach(() => { vi.unstubAllGlobals() })

// La vista web de Android sin DOM storage entrega null, no undefined.
it.each([null, undefined])('la app sigue si localStorage es %s', (almacen) => {
  vi.stubGlobal('localStorage', almacen)
  expect(leerVisitaRadar()).toBeNull()
  expect(() => marcarRadarLeido()).not.toThrow()
  expect(() => crearRepositorioMock()).not.toThrow()
})
