/**
 * Casos fijos de lectura para pruebas repetibles (datos 100 % ficticios).
 * `raw` simula el texto que devolvería Gemini; `esperado` es lo que la app debe concluir.
 * Las cifras esperadas las calcula TypeScript (calculateRealCost), nunca la IA.
 */
export interface CasoLectura {
  nombre: string
  fotos: { A: boolean; B: boolean }
  raw: string
  esperado:
    | { tipo: 'veredicto'; ganador: 'A' | 'B' | 'empate'; ahorro: number; sospechas: ('A' | 'B')[] }
    | { tipo: 'sin_ganador'; avisos: string[] }
}

const p = (product_name: string, price: unknown, quantity: unknown, unit: unknown, sospecha = false, notas = '') => ({
  product_name,
  price,
  quantity,
  unit,
  is_fake_offer_suspect: sospecha,
  ai_notes: notas,
})
const json = (...products: object[]) => JSON.stringify({ products })

export const CASOS_LECTURA: CasoLectura[] = [
  {
    nombre: 'Empate: mismo costo por gramo',
    fotos: { A: true, B: true },
    raw: json(p('Fideos Demo 500 g', 2, 500, 'g'), p('Fideos Demo 1 kg', 4, 1000, 'g')),
    esperado: { tipo: 'veredicto', ganador: 'empate', ahorro: 0, sospechas: [] },
  },
  {
    nombre: 'Presentación «ahorro» que cuesta más por uso',
    fotos: { A: true, B: true },
    raw: json(
      p('Detergente Demo 1 kg', 4.5, 20, 'usos'),
      p('Detergente Demo Ahorro 2 kg', 8.75, 35, 'usos', true, 'Cartel de ahorro; el precio por lavada no mejora.'),
    ),
    esperado: { tipo: 'veredicto', ganador: 'A', ahorro: 10, sospechas: ['B'] },
  },
  {
    nombre: 'Etiqueta borrosa: precio ilegible en B',
    fotos: { A: true, B: true },
    raw: json(p('Aceite Demo 1 L', 3.2, 1000, 'ml'), p('Aceite Demo 900 ml', null, 900, 'ml', false, 'Precio ilegible.')),
    esperado: { tipo: 'sin_ganador', avisos: ['Producto B: revisa precio.'] },
  },
  {
    nombre: 'Trae menos que antes: mismo precio, menos contenido',
    fotos: { A: true, B: true },
    raw: json(
      p('Galletas Demo 500 g', 3, 500, 'g'),
      p('Galletas Demo «nuevo envase» 450 g', 3, 450, 'g', true, 'Mismo precio con menos gramos.'),
    ),
    esperado: { tipo: 'veredicto', ganador: 'A', ahorro: 10, sospechas: ['B'] },
  },
  {
    nombre: 'Unidades distintas: no hay ganador',
    fotos: { A: true, B: true },
    raw: json(p('Jabón Demo 3 x 90 g', 2.1, 270, 'g'), p('Jabón Demo pack', 2.4, 4, 'unidades')),
    esperado: { tipo: 'sin_ganador', avisos: ['Las unidades no coinciden (A en g, B en unidades). Corrige la unidad para comparar.'] },
  },
  {
    nombre: 'Foto solo en B con un producto',
    fotos: { A: false, B: true },
    raw: json(p('Arroz Demo 2 kg', 2.3, 2000, 'g')),
    esperado: { tipo: 'sin_ganador', avisos: ['Producto A: no se pudo leer. Repite la foto o escribe sus datos.'] },
  },
]
