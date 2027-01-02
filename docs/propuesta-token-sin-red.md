# Historial vacío cuando el token no llega por la red

Estado: **implementado en el PR #74** (24/12/2026), con la prueba de abajo. Revisado: `geminiRinde.ts`, `guiaRindi.ts` y el cliente de datos ya tratan un error de red dentro de su `try`. Falta comprobar en un teléfono real qué devuelve Clerk al pedir el token sin red.

## Lo que pasa hoy (reproducido con red y cuentas ficticias)

- Ana tiene sesión y su copia del teléfono. La red se cae y pedir el token a Clerk falla por red.
- `tokenSesion()` atrapa ese error y devuelve `null`, lo mismo que «no hay sesión».
- `listarEscaneos()` de Supabase ve `null` y devuelve `[]` como si todo estuviera bien: no hay error de red, así que no se lee la copia de Ana y no aparece «Reintentar».
- Resultado: Ana ve su historial vacío, y «Exportar historial» en Cuenta puede bajar un archivo con 0 comparaciones.
- CI del PR #74, corrida 51668536738: `expected [] to deeply equal [ 'ana-local' ]`.

## Cambio propuesto

```ts
// tokenSesion.ts: «sin sesión» sigue siendo null; un fallo al pedirlo ya no se confunde con eso.
export async function tokenSesion(): Promise<string | null> {
  if (!obtener) return null
  try {
    return await obtener()
  } catch (error) {
    if (esErrorDeRed(error)) throw error
    return null
  }
}
```

- Con eso, `listarEscaneos()` lanza un error de red y `conRespaldo` lee la copia de quien pidió (ya corregido en el PR #74).
- A revisar con Dot: los otros que llaman a `tokenSesion()` (cliente de datos, `geminiRinde.ts`, `guiaRindi.ts`) recibirían ese error de red en vez de `null`; hoy ya tratan los errores de red, pero hay que confirmarlo con sus pruebas.
- Sin cambios de SQL, RLS ni datos guardados.

## Prueba que lo comprueba

```ts
it('si pedir el token también falla por red, Ana ve su copia y no un historial vacío', async () => {
  mundo.red = 'sin red'
  registrarToken(async () => { throw new TypeError('Failed to fetch') })
  expect(ids(await historial())).toEqual(['ana-local'])
})
```

Va en `src/services/historialRecuperable.test.ts` junto con el cambio. Pendiente además: comprobar en un teléfono real qué devuelve Clerk al pedir el token sin red.
