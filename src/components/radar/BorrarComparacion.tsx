import Trash2 from 'lucide-react/icons/trash-2'
import { useRef, useState } from 'react'

/** Entrada: duelo elegido · Proceso: confirmar o cancelar · Salida: una sola solicitud de borrado. */
export function BorrarComparacion({ nombre, onBorrar }: { nombre: string; onBorrar: () => Promise<void> }) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState(false)

  async function confirmar() {
    setOcupado(true)
    setError(false)
    try {
      await onBorrar()
      dialogo.current?.close()
    } catch {
      setError(true)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <>
      <button type="button" aria-label={`Borrar comparación de ${nombre}`} aria-haspopup="dialog"
        className="grid min-h-11 min-w-11 place-items-center rounded-xl text-gris hover:text-oferta"
        onClick={() => { setError(false); dialogo.current?.showModal() }}>
        <Trash2 size={19} aria-hidden="true" />
      </button>
      <dialog ref={dialogo} aria-label="Borrar comparación" onCancel={e => { if (ocupado) e.preventDefault() }}
        className="m-auto w-[min(22rem,92vw)] rounded-2xl bg-white p-4 text-tinta backdrop:bg-black/50">
        <h4 className="titular text-xl">¿Borrar esta comparación?</h4>
        <p className="my-3 break-words text-gris">{nombre}. Se quitará del historial y del ranking.</p>
        {error && <p role="alert" className="mb-3 text-oferta">No se pudo borrar. Revisa tu conexión y vuelve a intentarlo.</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="min-h-11 font-semibold" disabled={ocupado}
            onClick={() => dialogo.current?.close()}>Cancelar</button>
          <button type="button" className="min-h-11 rounded-xl bg-oferta font-semibold text-white" disabled={ocupado}
            onClick={() => void confirmar()}>{ocupado ? 'Borrando…' : 'Sí, borrar'}</button>
        </div>
      </dialog>
    </>
  )
}
