import type { Boletin } from '../schemas/boletin.schemas'

/** Respaldo sin conexión: consejos generales escritos a mano (no son noticias ni cifras reales). */
export const BOLETIN_LOCAL: Boletin = {
  generado: '2026-01-01T00:00:00.000Z',
  origen: 'local',
  notas: [
    { id: 'local-1', tema: 'precios', titulo: 'Mira el precio por unidad', resumen: 'Dos envases con el mismo precio pueden traer cantidades distintas. Compara por gramo, mililitro o lavada.' },
    { id: 'local-2', tema: 'ahorro', titulo: 'El formato grande no siempre rinde', resumen: 'Algunas presentaciones «ahorro» cuestan más por unidad que la regular. Rinde lo calcula en segundos.' },
    { id: 'local-3', tema: 'consumo', titulo: 'Revisa el ticket al pagar', resumen: 'Si te cobran distinto al cartel, pide la corrección en caja y repórtalo en el Radar como cobro irregular.' },
  ],
}
