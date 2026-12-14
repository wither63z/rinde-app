import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarPreferencias, leerPreferencias } from './preferenciasLocal'
import { registrarVibrador, vibrar } from './vibracion'

describe('vibrar', () => {
  beforeEach(() => {
    const m = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
  })
  afterEach(() => { registrarVibrador(); vi.unstubAllGlobals() })

  it('vibra por defecto con el vibrador registrado', () => {
    const fn = vi.fn(async () => {})
    registrarVibrador(fn)
    vibrar('error')
    expect(fn).toHaveBeenCalledWith('error')
  })

  it('no vibra si la preferencia está apagada', () => {
    const fn = vi.fn(async () => {})
    registrarVibrador(fn)
    guardarPreferencias({ ...leerPreferencias(), vibracion: false })
    vibrar()
    expect(fn).not.toHaveBeenCalled()
  })

  it('preferencias antiguas sin el campo quedan con vibración activada', () => {
    const viejas: Record<string, unknown> = { ...leerPreferencias() }
    delete viejas.vibracion
    localStorage.setItem('rinde:preferencias:v1', JSON.stringify({ ...viejas, ciudad: 'Quito' }))
    expect(leerPreferencias()).toMatchObject({ ciudad: 'Quito', vibracion: true })
  })
})
