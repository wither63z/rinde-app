import { SignIn, SignOutButton, UserButton } from '@clerk/react'
import { BellRing, History, LogOut, ScanLine } from 'lucide-react'
import { EstadoServicio } from '../components/EstadoServicio'
import { SmartSavingsIllustration } from '../components/illustrations'
import { aparienciaRinde } from '../features/sesion/apariencia'
import { useSesion } from '../features/sesion/contexto'
import { SkeletonTarjeta } from '../features/shell/Skeleton'
import { useAccount } from './useAccount'
import { supabase } from '../services/supabaseClient'

const VENTAJAS = [
  { Icono: History, texto: 'Tu historial de comparaciones en todos tus dispositivos' },
  { Icono: BellRing, texto: 'Reporta ofertas engañosas y reduflación al Radar' },
  { Icono: ScanLine, texto: 'Lectura de etiquetas con IA (30 por hora)' },
]

function Presentacion() {
  return (
    <section className="panel-rinde flex flex-col gap-4 sm:flex-row sm:items-center">
      <SmartSavingsIllustration size={120} className="shrink-0 self-center" />
      <div className="space-y-3">
        <h2 className="titular text-2xl">Tu cuenta Rinde</h2>
        <ul className="space-y-2">
          {VENTAJAS.map(({ Icono, texto }) => (
            <li key={texto} className="flex items-start gap-2.5 text-gris">
              <Icono aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-rinde" /> {texto}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Cuenta: inicio de sesión con Clerk (marca de Rinde), perfil y estado del servicio. */
export function AccountPage({ conectado, online, iaLista }: { conectado: boolean; online: boolean; iaLista: boolean }) {
  const { clerk, cargando, usuario } = useSesion()
  const { isInspector } = useAccount(supabase)
  const estado = <EstadoServicio online={online} conectado={conectado} clerk={clerk} iaLista={iaLista} />

  let principal
  if (!clerk) {
    principal = (
      <section className="panel-rinde space-y-2">
        <h2 className="titular text-2xl">Modo demo</h2>
        <p className="text-gris">Compara y guarda productos en este dispositivo sin cuenta. El inicio de sesión se activa al configurar Clerk.</p>
      </section>
    )
  } else if (cargando) {
    principal = <div role="status"><span className="sr-only">Cargando tu cuenta…</span><SkeletonTarjeta /></div>
  } else if (!usuario) {
    principal = (
      <div className="space-y-4">
        <Presentacion />
        <SignIn routing="hash" withSignUp appearance={aparienciaRinde} />
      </div>
    )
  } else {
    principal = (
      <section className="panel-rinde space-y-4" aria-labelledby="perfil">
        <div className="flex items-center gap-3">
          <UserButton appearance={{ elements: { avatarBox: 'size-12' } }} />
          <div className="min-w-0">
            <h2 id="perfil" className="titular truncate text-xl">{usuario.nombre ?? 'Tu cuenta'}</h2>
            <p className="truncate text-sm text-gris">{usuario.email}</p>
          </div>
          <span className={`ml-auto shrink-0 rounded-md px-2 py-1 text-xs font-bold ${isInspector ? 'bg-percha text-tinta' : 'bg-niebla text-gris'}`}>
            {isInspector ? 'Inspector' : 'Usuario'}
          </span>
        </div>
        <SignOutButton>
          <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-borde px-4 font-semibold hover:bg-niebla">
            <LogOut aria-hidden="true" size={18} /> Cerrar sesión
          </button>
        </SignOutButton>
      </section>
    )
  }

  return (
    <div className="mx-auto grid max-w-md gap-5 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="min-w-0">{principal}</div>
      {estado}
    </div>
  )
}
