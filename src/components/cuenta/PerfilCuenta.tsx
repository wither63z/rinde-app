import { SignOutButton, UserButton } from '@clerk/react'
import LogOut from 'lucide-react/icons/log-out'

interface Usuario { nombre: string | null; email: string | null }

/** Perfil de Clerk: avatar, nombre, correo, rol y Cerrar sesión. Solo props. */
export function PerfilCuenta({ usuario, inspector, salirNativo }: { usuario: Usuario; inspector: boolean; salirNativo?: (() => Promise<void>) | null }) {
  return (
    <section className="panel-rinde space-y-4" aria-labelledby="perfil">
      <div className={`grid items-start gap-3 ${salirNativo ? 'grid-cols-1' : 'grid-cols-[3rem_minmax(0,1fr)]'}`}>
        {!salirNativo && (
          <div className="size-12 min-w-0">
            <UserButton appearance={{ elements: {
              rootBox: 'size-12', userButtonBox: 'size-12', userButtonTrigger: 'size-12', avatarBox: 'size-12',
            } }} />
          </div>
        )}
        <div className="min-w-0 space-y-1">
          <h2 id="perfil" className="titular text-xl leading-tight [overflow-wrap:anywhere]">{usuario.nombre || 'Tu cuenta'}</h2>
          {usuario.email && <p className="text-sm text-gris [overflow-wrap:anywhere]">{usuario.email}</p>}
          <span className={`inline-block rounded-md px-2 py-1 text-xs font-bold ${inspector ? 'bg-percha text-tinta' : 'bg-niebla text-gris'}`}>
            {inspector ? 'Inspector' : 'Usuario'}
          </span>
        </div>
      </div>
      {salirNativo ? <button type="button" className="control-rinde" onClick={() => void salirNativo()}>Cerrar sesión</button> : <SignOutButton>
        <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-borde-control px-4 font-semibold hover:bg-niebla">
          <LogOut aria-hidden="true" size={18} /> Cerrar sesión
        </button>
      </SignOutButton>}
    </section>
  )
}
