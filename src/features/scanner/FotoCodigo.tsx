import Camera from 'lucide-react/icons/camera'
import { useState } from 'react'
import { useEntornoExpo } from '../../contextos/entornoExpo'
import { hayLectorNativo, leerCodigoDeFoto } from '../../services/lectorBarras'

/** Botón para fotografiar el código (solo si el navegador trae BarcodeDetector). Devuelve los dígitos. */
export function FotoCodigo({ onCodigo }: { onCodigo: (codigo: string) => void }) {
  const tomarFoto = useEntornoExpo()?.tomarFoto
  const [aviso, setAviso] = useState('')
  if (!hayLectorNativo()) return <p className="text-sm text-gris">Este navegador no lee códigos con la cámara. Escribe los números de debajo de las barras.</p>

  async function procesar(foto: Blob | null) {
    setAviso('')
    if (!foto) return
    const codigo = await leerCodigoDeFoto(foto)
    if (codigo) onCodigo(codigo)
    else setAviso('No se encontró un código en la foto. Acércate a las barras o escríbelo.')
  }
  async function conExpo() {
    try {
      const img = await tomarFoto?.()
      if (img) await procesar(new Blob([Uint8Array.from(atob(img.base64), (c) => c.charCodeAt(0))], { type: img.mimeType }))
    } catch {
      setAviso('No se pudo abrir la cámara. Dale permiso a Rinde o escribe los números del código.')
    }
  }

  const clase = 'inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-tinta px-4 font-semibold text-white'
  return (
    <div className="space-y-1">
      {tomarFoto
        ? <button type="button" className={clase} onClick={() => void conExpo()}><Camera aria-hidden="true" size={18} /> Fotografiar el código</button>
        : <label className={clase}><Camera aria-hidden="true" size={18} /> Fotografiar el código
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void procesar(e.target.files?.[0] ?? null)} />
          </label>}
      {aviso && <p role="alert" className="text-sm text-oferta">{aviso}</p>}
    </div>
  )
}
