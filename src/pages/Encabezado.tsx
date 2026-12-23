import { LimiteBloque } from '../components/LimiteBloque'
import { IndicadorSincronizacion } from '../features/offline/IndicadorSincronizacion'
import { EstadoApp } from '../features/shell/EstadoApp'
import { isGeminiConfigured } from '../services/geminiRinde'

/** Logo, punto de conexión y comparaciones por subir. Cada pieza se aísla: si una falla, las demás siguen. */
export function Encabezado({ nativo, online, cola }: { nativo: boolean; online: boolean; cola: { pendientes: number; reciente: boolean } }) {
  return (
    <header className="flex items-center justify-between">
      <h1 className="flex items-center gap-2">
        {nativo ? <span aria-hidden="true" className="icono-rinde-nativo size-9 rounded-lg" /> :
          <img src="/icons/icono-192.png" alt="" width="36" height="36" className="size-9 rounded-lg" />}
        <span className="titular text-2xl">Rinde</span>
      </h1>
      <div className="flex flex-col items-end gap-1">
        <LimiteBloque silencioso nombre="el estado de conexión"><EstadoApp online={online} iaLista={isGeminiConfigured()} /></LimiteBloque>
        <LimiteBloque silencioso nombre="el aviso de sincronización"><IndicadorSincronizacion pendientes={cola.pendientes} reciente={cola.reciente} /></LimiteBloque>
      </div>
    </header>
  )
}
