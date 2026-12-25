// Ocupa el lugar de una pieza que Rinde no usa en la web publicada (lista en recortesWeb.cjs).
// Si algún día se usa, falla con este mensaje en vez de dibujar algo a medias.
const avisar = (nombre) => () => {
  throw new Error(`«${nombre}» no está en el paquete web: quita su línea de scripts/metro/recortesWeb.cjs`)
}

module.exports = new Proxy({ __esModule: true }, {
  get: (pieza, nombre) => {
    if (nombre in pieza || typeof nombre === 'symbol') return pieza[nombre]
    return (pieza[nombre] = avisar(nombre))
  },
})
