import { useEffect, useState } from 'react'
import type { SupabaseClient, User } from '@supabase/supabase-js'

export type RindeRole = 'usuario' | 'inspector'

export function useAccount(client: SupabaseClient | null) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<{ id: string; role: RindeRole } | null>(null)

  useEffect(() => {
    if (!client) return
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [client])

  const userId = user?.id
  useEffect(() => {
    if (!client || !userId) return
    let active = true
    void Promise.resolve(client.from('profiles').select('role').eq('id', userId).maybeSingle()).then(
      ({ data, error }) => {
        if (active && !error) setProfile({ id: userId, role: data?.role === 'inspector' ? 'inspector' : 'usuario' })
      },
      () => { if (active) setProfile(null) },
    )
    return () => { active = false }
  }, [client, userId])

  return { user, isInspector: Boolean(userId && profile?.id === userId && profile.role === 'inspector') }
}
