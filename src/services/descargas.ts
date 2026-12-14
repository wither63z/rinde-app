/** Entrada: nombre, texto y tipo MIME · Proceso: Blob + enlace temporal · Salida: descarga en el navegador. */
export function descargarTexto(nombre: string, texto: string, tipo: string): void {
  if (typeof document === 'undefined') return
  const url = URL.createObjectURL(new Blob([texto], { type: `${tipo};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
