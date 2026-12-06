import { useState } from 'react'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { AuthForm } from '../components/AuthForm'

export function AccountPage({ client, user, online, iaLista }: {
  client: SupabaseClient | null; user: User | null; online: boolean; iaLista: boolean
}) {
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)

  const estadoIa = iaLista ? (online ? 'Disponible' : 'Sin conexión') : 'Solo manual'
  const estado = (
    <section className="panel-rinde space-y-3" aria-labelledby="estado-servicio">
      <h2 id="estado-servicio" className="titular text-lg">Estado del servicio</h2>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-3"><dt>Conexión</dt><dd>{online ? 'En línea' : 'Sin conexión'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Supabase</dt><dd>{client ? 'Configurado' : 'Modo demo'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Lectura con IA</dt><dd>{estadoIa}</dd></div>
      </dl>
    </section>
  )
  if (!client) return (
    <div className="space-y-5">
      <section className="panel-rinde space-y-2">
        <h2 className="titular text-2xl">Cuenta</h2>
        <p className="text-gris">En modo demo puedes comparar y guardar productos en este dispositivo sin una cuenta.</p>
      </section>
      {estado}
    </div>
  )

  if (!user) {
    return (
      <div className="space-y-5">
        <AuthForm
          signIn={async (credentials) => {
            const { error } = await client.auth.signInWithPassword(credentials)
            if (error) throw error
          }}
          signUp={async (credentials) => {
            const { data, error } = await client.auth.signUp(credentials)
            if (error) throw error
            return { confirmationRequired: !data.session }
          }}
        />
        {estado}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <section className="panel-rinde space-y-3">
      <h2 className="titular text-2xl">Cuenta</h2>
      <p>{user.email}</p>
      <button type="button" disabled={signingOut} className="min-h-11 font-semibold underline" onClick={async () => {
        setSigningOut(true)
        setError('')
        try {
          const { error } = await client.auth.signOut()
          if (error) throw error
        } catch {
          setError('No se pudo cerrar la sesión.')
        } finally {
          setSigningOut(false)
        }
      }}>Cerrar sesión</button>
      {error && <p role="alert">{error}</p>}
      </section>
      {estado}
    </div>
  )
}
