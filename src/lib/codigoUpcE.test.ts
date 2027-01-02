import { describe, expect, it } from 'vitest'
import { codigoValido } from './buscarPorCodigo'
import { upcEaUpcA } from './codigoUpcE'

describe('upcEaUpcA', () => {
  it.each([
    ['01234505', '012000003455'],
    ['01234531', '012300000451'],
    ['01234543', '012340000053'],
    ['01234565', '012345000065'],
  ])('%s se expande a %s y pasa el dígito verificador', (corto, largo) => {
    expect(upcEaUpcA(corto)).toBe(largo)
    expect(codigoValido(largo)).toBe(true)
  })

  it.each(['96385074', '1234', '', '0123456a'])('%s no es un UPC-E', (codigo) => {
    expect(upcEaUpcA(codigo)).toBeNull()
  })
})
