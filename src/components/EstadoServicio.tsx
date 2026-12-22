import Activity from 'lucide-react/icons/activity'
import Database from 'lucide-react/icons/database'
import ShieldCheck from 'lucide-react/icons/shield-check'
import ScanLine from 'lucide-react/icons/scan-line'
import Wifi from 'lucide-react/icons/wifi'
import type { LucideIcon } from 'lucide-react'

type Tono = 'ok' | 'aviso' | 'neutro' | 'conteo'
const PUNTO: Record<Exclude<Tono, 'conteo'>, string> = { ok: 'bg-rinde', aviso: 'bg-amber-500', neutro: 'bg-gris/50' }
const TONO: Record<Tono, string> = { ok: 'text-tinta', aviso: 'text-aviso', neutro: 'text-gris', conteo: 'text-gris' }

function Fila({ Icono, nombre, valor, tono }: { Icono: LucideIcon; nombre: string; valor: string; tono: Tono }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="flex items-center gap-2.5 font-medium">
        <Icono aria-hidden="true" size={18} className="text-gris" /> {nombre}
      </dt>
      <dd className={`flex items-center gap-2 text-sm font-semibold ${TONO[tono]}`}>
        {tono !== 'conteo' && <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${PUNTO[tono]}`} />}
        {valor}
      </dd>
    </div>
  )
}

/** Estado de conexión, base de datos, sesión e IA, con texto (nunca solo color). */
export function EstadoServicio({ online, conectado, clerk, iaLista, comparaciones, codigos }: { comparaciones: number | null; codigos: number; online: boolean; conectado: boolean; clerk: boolean; iaLista: boolean }) {
  return (
    <section className="panel-rinde" aria-labelledby="estado-servicio">
      <h2 id="estado-servicio" className="titular flex items-center gap-2 text-lg"><Activity aria-hidden="true" size={20} /> Estado del servicio</h2>
      <dl className="mt-2 divide-y divide-borde">
        <Fila Icono={Wifi} nombre="Conexión" valor={online ? 'En línea' : 'Sin conexión'} tono={online ? 'ok' : 'aviso'} />
        <Fila Icono={Database} nombre="Supabase" valor={conectado ? 'Configurado' : 'Modo demo'} tono={conectado ? 'ok' : 'neutro'} />
        <Fila Icono={ShieldCheck} nombre="Inicio de sesión" valor={clerk ? 'Clerk' : 'Invitado'} tono={clerk ? 'ok' : 'neutro'} />
        <Fila Icono={ScanLine} nombre="Lectura con IA" valor={iaLista ? (online ? 'Disponible' : 'Sin conexión') : 'Solo manual'} tono={iaLista && online ? 'ok' : 'neutro'} />
        <Fila Icono={Database} nombre="Comparaciones en este dispositivo" valor={comparaciones?.toString() ?? 'Sin datos'} tono="conteo" />
        <Fila Icono={ScanLine} nombre="Códigos memorizados" valor={String(codigos)} tono="conteo" />
      </dl>
    </section>
  )
}
