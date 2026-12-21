import { limiteVerificacion } from '../lib/frescuraPrecio'
import { tokenSesion } from './tokenSesion'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { PriceAlertInput } from '../schemas/rinde.schemas'
import { normalizeText } from '../lib/normalizeText'
import {
  NoImplementadoError,
  type AlertFilters,
  type NewScan,
  type PriceAlert,
  type RepositorioRinde,
  type Scan,
} from '../types/repositorio'

/** Adapter real. La seguridad la imponen las políticas RLS de supabase/migrations. */
export function crearRepositorioSupabase(db: SupabaseClient): RepositorioRinde {
  // Asegura el perfil antes de escribir (las FK de scans/price_alerts lo exigen). Idempotente.
  const asegurarPerfil = async () => {
    const { error } = await db.from('profiles').upsert({}, { onConflict: 'id', ignoreDuplicates: true })
    if (error) throw error
  }

  return {
    nombre: 'supabase',

    async guardarEscaneo(scan: NewScan) {
      await asegurarPerfil()
      const { data, error } = await db.from('scans').insert(scan).select().single()
      if (error) throw error
      return data as Scan
    },

    async listarEscaneos() {
      // Sin sesión no hay historial propio (anon no tiene permiso sobre scans desde 0006).
      if (!(await tokenSesion())) return []
      const { data, error } = await db.from('scans').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data as Scan[]
    },

    async eliminarEscaneo(id: string) {
      // RLS no da error al borrar una fila ajena: simplemente no borra nada. Por eso se piden las filas borradas.
      const { data, error } = await db.from('scans').delete().eq('id', id).select('id')
      if (error) throw error
      if (!data.length) throw new Error('Comparación no encontrada')
    },

    async reportarAlerta(alerta: PriceAlertInput) {
      await asegurarPerfil()
      const { data, error } = await db.from('price_alerts').insert(alerta).select().single()
      if (error) throw error
      return data as PriceAlert
    },

    async listarAlertas(filtros: AlertFilters = {}) {
      let q = db.from('price_alerts').select('*').order('created_at', { ascending: false }).limit(200)
      if (filtros.status) q = q.eq('status', filtros.status)
      if (filtros.category) q = q.eq('category', filtros.category)
      const { data, error } = await q
      if (error) throw error
      const texto = normalizeText(filtros.query ?? '')
      const alertas = data as PriceAlert[]
      // Búsqueda sin tildes en el cliente (pocas filas); migrar a unaccent/FTS si crece.
      return texto
        ? alertas.filter((a) => normalizeText(`${a.product_name} ${a.store_name ?? ''}`).includes(texto))
        : alertas
    },

    async verificarAlerta(id: string) {
      const { data, error } = await db
        .from('price_alerts')
        .update({ status: 'verificado' })
        .eq('id', id)
        .eq('status', 'pendiente')
        .gte('created_at', limiteVerificacion())
        .select()
        .single()
      if (error) throw error
      return data as PriceAlert
    },

    async subirFotoEtiqueta() {
      throw new NoImplementadoError('subirFotoEtiqueta (supabase)')
    },
  }
}
