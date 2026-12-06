import { useState } from 'react'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { AuthForm } from '../components/AuthForm'

export function AccountPage({ client, user }: { client: SupabaseClient | null; user: User | null }) {
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)

  if (!client) return <p>En modo demo puedes comparar y guardar productos en este dispositivo sin una cuenta.</p>

  if (!user) {
    return <AuthForm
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
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Cuenta</h2>
      <p>{user.email}</p>
      <button type="button" disabled={signingOut} className="underline" onClick={async () => {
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
  )
}
