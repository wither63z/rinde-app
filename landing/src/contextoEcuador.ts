import { CASOS_DEMO } from './casosDemo'
import { dinero } from '../../src/lib/formato'
import { precioConIva } from '../../src/lib/promosIva'

/** Cifras oficiales del INEC (consultadas el 21 de diciembre de 2026). Al actualizar una, cambiar también su fecha y su enlace. */
export const CANASTA = {
  valor: 838.28,
  periodo: 'noviembre de 2026',
  fuente: 'https://www.ecuadorencifras.gob.ec/canasta-familiar-basica-de-consumo-cfbc/',
} as const

/** Encuesta de ingresos y gastos de los hogares, 2024-2025 (boletín del 29 de mayo de 2026). */
export const ENIGHUR = {
  alimentos: '22,2 %',
  tiendas: '42,9 %',
  mercados: '23,9 %',
  fuente: 'https://www.ecuadorencifras.gob.ec/institucional/los-hogares-ecuatorianos-transforman-sus-patrones-de-consumo-alimentacion-conectividad-y-transporte-concentran-el-mayor-gasto-familiar/',
} as const

export interface Trampa {
  titulo: string
  texto: string
  recargo: string
}

/** Cuánto más cuesta la misma cantidad en cada ejemplo del teléfono. Lo calcula el motor; nada se escribe a mano. */
function recargoDe(id: string): string {
  const lados = CASOS_DEMO.find((c) => c.id === id)?.lados.map((l) => l.porUnidad) ?? []
  const [menor, mayor] = [Math.min(...lados), Math.max(...lados)]
  return `+${Math.round((mayor / menor - 1) * 100)} %`
}

export const TRAMPAS: readonly Trampa[] = [
  { titulo: 'Formato «ahorro» más caro', texto: 'Dos kilos de detergente a $8,75 contra uno a $4,50: el grande cuesta más por lavada.', recargo: recargoDe('formato') },
  { titulo: 'El paquete trae menos', texto: 'Las galletas bajan de 450 g a 400 g y el precio no se mueve de $2,10.', recargo: recargoDe('menos') },
  { titulo: 'Cartel sin IVA', texto: `Un precio de $4,00 «más IVA» termina en ${dinero(precioConIva(4, { tasa: 15, incluido: false }))} en la caja.`, recargo: '+15 %' },
]
