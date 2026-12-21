import type { Boletin } from '../schemas/boletin.schemas'

/** Respaldo sin conexión: consejos generales escritos a mano (no son noticias ni cifras reales). */
const consejos: Boletin = {
  generado: '2026-01-01T00:00:00.000Z',
  origen: 'local',
  notas: [
    { id: 'local-1', tema: 'precios', titulo: 'Mira el precio por unidad', resumen: 'Dos envases con el mismo precio pueden traer cantidades distintas. Compara por gramo, mililitro o lavada.' },
    { id: 'local-2', tema: 'ahorro', titulo: 'El formato grande no siempre rinde', resumen: 'Algunas presentaciones «ahorro» cuestan más por unidad que la regular. Rinde lo calcula en segundos.' },
    { id: 'local-3', tema: 'consumo', titulo: 'Revisa el ticket al pagar', resumen: 'Si te cobran distinto al cartel, pide la corrección en caja y repórtalo en el Radar como cobro irregular.' },
    { id: 'local-4', tema: 'ahorro', titulo: '¿Te sirve el 3 por 2?', resumen: 'Divide el total por los tres paquetes. Si uno se va a vencer antes de usarlo, compara también cuánto pagarías por llevar solo dos.' },
    { id: 'local-5', tema: 'consumo', titulo: 'Compara el peso escurrido', resumen: 'En dos latas de atún, busca cuántos gramos quedan sin el líquido. Usa ese peso en ambos lados de Manual.' },
    { id: 'local-6', tema: 'precios', titulo: '¿Libras o kilos?', resumen: 'En Manual puedes elegir libras para un producto y kilos para el otro. Abre «Otra unidad» en el segundo producto.' },
    { id: 'local-7', tema: 'ahorro', titulo: 'Detergente por lavada', resumen: 'Si las etiquetas indican para cuántas lavadas alcanza cada funda, compara por usos y mantén la misma carga de ropa.' },
    { id: 'local-8', tema: 'consumo', titulo: 'Comprueba el precio del combo', resumen: 'Suma lo que pagarías por separado por los productos que sí necesitas. Compara esa suma con el precio del combo.' },
  ],
}

export const BOLETIN_LOCAL: Boletin = {
  ...consejos,
  get notas() {
    const inicio = Math.floor(Date.now() / 7_200_000) % consejos.notas.length
    return [...consejos.notas.slice(inicio), ...consejos.notas.slice(0, inicio)].slice(0, 8)
  },
}
