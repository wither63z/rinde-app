import { describe, expect, it } from 'vitest'
import { haySesionGuardada, necesitaClerk } from './sesionGuardada'

const LIMPIA = { search: '', hash: '' }

describe('sesión guardada', () => {
  it('reconoce la cookie de Clerk con y sin sufijo; 0 es sin sesión', () => {
    expect(haySesionGuardada('a=1; __client_uat=1790000000')).toBe(true)
    expect(haySesionGuardada('__client_uat_Demo12=1790000000')).toBe(true)
    expect(haySesionGuardada('__client_uat=0; __client_uat_Demo12=0')).toBe(false)
    expect(haySesionGuardada('')).toBe(false)
  })
  it('una visita sin sesión no necesita Clerk', () => {
    expect(necesitaClerk('', LIMPIA)).toBe(false)
    expect(necesitaClerk('__client_uat=0', { search: '?utm=demo', hash: '#ayuda' })).toBe(false)
  })
  it('lo necesita con sesión, al volver de un proveedor o a mitad del ingreso', () => {
    expect(necesitaClerk('__client_uat=1790000000', LIMPIA)).toBe(true)
    expect(necesitaClerk('', { search: '?__clerk_status=verified', hash: '' })).toBe(true)
    expect(necesitaClerk('', { search: '', hash: '#/factor-one' })).toBe(true)
  })
})
