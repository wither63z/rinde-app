/** Versiones de color de la landing. Los colores de cada una están en temas.css. */
export const TEMAS = ['cielo', 'blanco', 'turquesa', 'mandarina'] as const

/**
 * Entrada: la dirección de la página y lo guardado en este navegador
 * Proceso: `?tema=turquesa` manda y no se guarda; si no, se repite el de la visita anterior o se sortea uno
 * Salida: `data-tema` en <html>. Es texto porque va dentro del HTML ya generado y corre antes del
 * primer dibujo: así no se ve un salto de color. Sin almacenamiento, se sortea en cada visita.
 */
export const GUION_TEMA = `(function () {
  var temas = ${JSON.stringify(TEMAS)}, clave = 'rinde-landing-tema'
  var tema = new URLSearchParams(location.search).get('tema')
  if (temas.indexOf(tema) < 0) {
    tema = temas[Math.floor(Math.random() * temas.length)]
    try {
      var guardado = localStorage.getItem(clave)
      if (temas.indexOf(guardado) >= 0) tema = guardado
      else localStorage.setItem(clave, tema)
    } catch (e) {}
  }
  document.documentElement.dataset.tema = tema
})()`
