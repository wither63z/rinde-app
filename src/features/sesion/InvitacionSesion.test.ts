import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { InvitacionSesion } from './InvitacionSesion'
import { AYUDA_MAS } from '../../data/ayudaRindeMas'

test('la cuenta no promete migrar el historial del invitado', () => {
  const html = renderToStaticMarkup(createElement(InvitacionSesion, { motivo: 'cuenta' }))
  expect(html).toContain('Tus comparaciones sin cuenta se quedan en este dispositivo.')
  expect(html).toContain('nuevas comparaciones en línea')
  expect(html).not.toContain('respaldarlo')
  expect(AYUDA_MAS.find(({ id }) => id === 'invitado')?.respuesta).toContain('Las comparaciones sin cuenta se quedan en este dispositivo.')
  expect(AYUDA_MAS.find(({ id }) => id === 'sin-red-guardar')?.respuesta).toContain('estás en esa misma cuenta')
})
