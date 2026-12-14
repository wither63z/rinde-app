import { SignOutButton, UserButton } from '@clerk/react'
import LogOut from 'lucide-react/icons/log-out'

interface Usuario { nombre: string | null; email: string | null }

/** Perfil de Clerk: avatar, nombre, correo, rol y Cerrar sesión. Solo props. */
export function PerfilCuenta({ usuario, inspector, salirNativo }: { usuario: Usuario; inspector: boolean; salirNativo?: (() => Promise<void>) | null }) {
  return (
    <section className="panel-rinde space-y-4" aria-labelledby="perfil">
      <div className="flex items-center gap-3">
        {!salirNativo && <UserButton appearance={{ elements: { avatarBox: 'size-12' } }} />}
        <div className="min-w-0">
          <h2 id="perfil" className="titular truncate text-xl">{usuario.nombre ?? 'Tu cuenta'}</h2>
          <p className="truncate text-sm text-gris">{usuario.email}</p>
        </div>
        <span className={`ml-auto shrink-0 rounded-md px-2 py-1 text-xs font-bold ${inspector ? 'bg-percha text-tinta' : 'bg-niebla text-gris'}`}>
          {inspector ? 'Inspector' : 'Usuario'}
        </span>
      </div>
      {salirNativo ? <button type="button" className="control-rinde" onClick={() => void salirNativo()}>Cerrar sesión</button> : <SignOutButton>
        <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-borde-control px-4 font-semibold hover:bg-niebla">
          <LogOut aria-hidden="true" size={18} /> Cerrar sesión
        </button>
      </SignOutButton>}
    </section>
  )
}
