import ScanBarcode from 'lucide-react/icons/scan-barcode'
import { useState } from 'react'
import { buscarPorCodigo, codigoValido, type PrecioAnterior } from '../../lib/buscarPorCodigo'
import { leerCodigos } from '../../services/codigosLocales'
import type { Scan } from '../../types/repositorio'
import { FotoCodigo } from './FotoCodigo'
import { PrecioCodigo } from './PrecioCodigo'

/** Lectura rápida de código de barras contra lo guardado en este teléfono: sin IA ni cupo. */
export function LectorCodigo({ scans }: { scans: readonly Scan[] }) {
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const [consulta, setConsulta] = useState<{ codigo: string; anterior: PrecioAnterior | null } | null>(null)
  const [error, setError] = useState('')

  function buscar(codigo: string) {
    const limpio = codigo.replace(/\D/g, '')
    setTexto(limpio)
    if (!codigoValido(limpio)) { setError('Revisa el código: deben ser 8, 12 o 13 dígitos y el último no coincide.'); setConsulta(null); return }
    setError('')
    setConsulta({ codigo: limpio, anterior: buscarPorCodigo(limpio, scans, leerCodigos()) })
  }

  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-borde-control bg-white px-3 text-sm font-semibold">
        <ScanBarcode aria-hidden="true" size={18} /> Leer código de barras
      </button>
    )
  }
  return (
    <section className="panel-rinde space-y-3" aria-labelledby="lector-codigo">
      <div className="flex items-center justify-between gap-2">
        <h3 id="lector-codigo" className="titular flex items-center gap-2 text-lg"><ScanBarcode aria-hidden="true" size={20} /> Código de barras</h3>
        <button type="button" className="min-h-11 px-2 text-sm font-semibold text-gris underline" onClick={() => { setAbierto(false); setConsulta(null) }}>Cerrar</button>
      </div>
      <p className="text-sm text-gris">Compara con el último precio que guardaste de ese producto. No usa la IA ni gasta lecturas.</p>
      <FotoCodigo onCodigo={buscar} />
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); buscar(texto) }}>
        <label className="block min-w-0 flex-1 text-sm font-medium">Números del código
          <input className="control-rinde" inputMode="numeric" autoComplete="off" maxLength={14} value={texto} onChange={(e) => setTexto(e.target.value)} />
        </label>
        <button type="submit" className="min-h-11 rounded-xl bg-tinta px-4 font-semibold text-white">Buscar</button>
      </form>
      {error && <p role="alert" className="text-sm font-semibold text-oferta">{error}</p>}
      {consulta && <PrecioCodigo key={consulta.codigo} codigo={consulta.codigo} anterior={consulta.anterior} />}
    </section>
  )
}
