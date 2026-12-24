import { limiteVerificacion } from '../lib/frescuraPrecio'
import { tokenSesion } from './tokenSesion'
import type { SupabaseClient } from '@supabase/supabase-js'
import { prepararFotoEvidencia } from '../lib/fotoEvidencia'
import { matchesSearch } from '../lib/normalizeText'
import { subirFotoAStorage } from './storageFotos'
import {
  type AlertFilters,
  type NewAlert,
  type NewScan,
  type PriceAlert,
  type RepositorioRinde,
  type Scan,
} from '../types/repositorio'

/** Código de PostgreSQL para una clave primaria que ya existe. */
const ID_REPETIDO = '23505'

/** Columna del autor. Se envía escrita: si la sesión cambió a mitad del envío, RLS lo rechaza (42501). */
const AUTOR = { scans: 'user_id', price_alerts: 'reporter_id' } as const

/** Adapter real. La seguridad la imponen las políticas RLS de supabase/migrations. */
export function crearRepositorioSupabase(db: SupabaseClient): RepositorioRinde {
  // Asegura el perfil antes de escribir (las FK de scans/price_alerts lo exigen). Idempotente.
  const asegurarPerfil = async () => {
    const { error } = await db.from('profiles').upsert({}, { onConflict: 'id', ignoreDuplicates: true })
    if (error) throw error
  }

  // Id repetido = un envío anterior sí llegó y se perdió la respuesta: se devuelve esa fila (RLS decide si es visible).
  const insertarUnaVez = async (tabla: 'scans' | 'price_alerts', { dueno, ...datos }: NewScan | NewAlert): Promise<unknown> => {
    const fila = dueno === undefined ? datos : { ...datos, [AUTOR[tabla]]: dueno }
    await asegurarPerfil()
    const { data, error } = await db.from(tabla).insert(fila as NewScan).select().single()
    if (!error) return data
    if (error.code !== ID_REPETIDO || !fila.id) throw error
    const previa = await db.from(tabla).select('*').eq('id', fila.id).maybeSingle()
    if (previa.error || !previa.data) throw previa.error ?? error
    return previa.data
  }

  return {
    nombre: 'supabase',

    async guardarEscaneo(scan: NewScan) {
      return await insertarUnaVez('scans', scan) as Scan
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

    async reportarAlerta(alerta: NewAlert) {
      return await insertarUnaVez('price_alerts', alerta) as PriceAlert
    },

    async listarAlertas(filtros: AlertFilters = {}) {
      let q = db.from('price_alerts').select('*').order('created_at', { ascending: false }).limit(200)
      if (filtros.status) q = q.eq('status', filtros.status)
      if (filtros.category) q = q.eq('category', filtros.category)
      const { data, error } = await q
      if (error) throw error
      // Búsqueda sin tildes en el cliente (pocas filas); migrar a unaccent/FTS si crece.
      return (data as PriceAlert[]).filter((a) => matchesSearch(`${a.product_name} ${a.store_name ?? ''}`, filtros.query ?? ''))
    },

    async eliminarAlertaPropia(id: string) {
      // Un inspector puede borrar cualquier reporte (0008): por eso se exige que sea propio y pendiente, además de RLS (0010).
      const { data: yo, error: sinSesion } = await db.rpc('usuario_actual')
      if (sinSesion) throw sinSesion
      if (typeof yo !== 'string' || !yo) throw new Error('Inicia sesión para retirar tu reporte')
      const { data, error } = await db.from('price_alerts').delete()
        .eq('id', id).eq('reporter_id', yo).eq('status', 'pendiente').select('id')
      if (error) throw error
      if (!data.length) throw new Error('Reporte pendiente no encontrado')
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

    async subirFotoEtiqueta(foto: Blob) {
      return subirFotoAStorage(await prepararFotoEvidencia(foto))
    },
  }
}
