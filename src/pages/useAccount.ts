import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { useSesion } from '../features/sesion/contexto'

export type RindeRole = 'usuario' | 'inspector'

/** Entrada: cliente Supabase · Proceso: usuario de Clerk + rol en profiles · Salida: usuario y si es inspector. */
export function useAccount(client: SupabaseClient | null) {
  const { usuario } = useSesion()
  const [profile, setProfile] = useState<{ id: string; role: RindeRole } | null>(null)

  const userId = usuario?.id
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

  return { user: usuario, isInspector: Boolean(userId && profile?.id === userId && profile.role === 'inspector') }
}
