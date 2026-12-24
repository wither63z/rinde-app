import type { ListaCompra } from '../schemas/listaCompra.schemas'
import { dinero } from './formato'
import { estadoPresupuesto, redondear, sinEmojis } from './listaCompra'
import { COLORES, corto, FIRMA, TARJETA, type Lienzo } from './tarjetaCompartir'

/** Los que caben con letra legible en una imagen de 800 x 500. */
export const MAX_ITEMS_RECIBO = 5

export interface ItemRecibo { nombre: string; precio: string; comprado: boolean }
export interface ContenidoLista {
  items: ItemRecibo[]
  /** Productos que no caben en la imagen. */
  otros: number
  comprados: number
  total: number
  /** Montos en USD: lo ya pagado, lo que falta comprar y lo ahorrado frente a las opciones descartadas. */
  gastado: number
  pendiente: number
  ahorro: number
}

/** Entrada: lista de compras · Proceso: usa los totales de estadoPresupuesto · Salida: datos del recibo. */
export function contenidoLista(lista: ListaCompra): ContenidoLista {
  const e = estadoPresupuesto(lista)
  return {
    items: lista.items.slice(0, MAX_ITEMS_RECIBO).map((i) => ({
      nombre: corto(sinEmojis(i.nombre), 34), precio: dinero(i.pagado ?? i.precio), comprado: i.pagado !== undefined,
    })),
    otros: Math.max(0, lista.items.length - MAX_ITEMS_RECIBO),
    comprados: e.comprados,
    total: lista.items.length,
    // `gasto` suma lo pagado y lo previsto; el recibo los muestra por separado.
    gastado: redondear(e.gasto - e.pendiente),
    pendiente: e.pendiente,
    ahorro: e.ahorro,
  }
}

/** Texto plano equivalente, para copiar cuando no se puede compartir la imagen. */
export function textoRecibo(lista: ListaCompra): string {
  const c = contenidoLista(lista)
  const ahorro = c.ahorro > 0 ? ` Ahorro: ${dinero(c.ahorro)}.` : ''
  return `Mi lista de compras: ${c.comprados} de ${c.total} comprados. Gastado: ${dinero(c.gastado)}. Falta: ${dinero(c.pendiente)}.${ahorro} ${FIRMA}.`
}

type LienzoRecibo = Lienzo & Pick<CanvasRenderingContext2D, 'textAlign'>
const IZQUIERDA = 64
const DERECHA = TARJETA.ancho - 64

/**
 * Entrada: contexto 2D de un canvas de 800x500 y la lista
 * Proceso: fondo niebla, encabezado, primeros productos, tres totales y firma
 * Salida: dibujo listo para exportar como PNG
 */
export function dibujarReciboLista(ctx: LienzoRecibo, lista: ListaCompra): void {
  const c = contenidoLista(lista)
  const caja = (color: string, x: number, y: number, ancho: number, alto: number) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, ancho, alto)
  }
  const texto = (t: string, x: number, y: number, fuente: string, color: string = COLORES.tinta, lado: CanvasTextAlign = 'left') => {
    ctx.fillStyle = color
    ctx.font = `${fuente} sans-serif`
    ctx.textAlign = lado
    ctx.fillText(t, x, y)
  }

  caja(COLORES.niebla, 0, 0, TARJETA.ancho, TARJETA.alto)
  caja(COLORES.rinde, 0, 0, 24, TARJETA.alto)
  caja(COLORES.percha, IZQUIERDA, 40, 300, 44)
  texto('Mi lista de compras', IZQUIERDA + 16, 71, 'bold 24px')
  texto(`${c.comprados} de ${c.total} comprados`, DERECHA, 71, '24px', COLORES.tinta, 'right')

  if (c.items.length === 0) texto('La lista está vacía.', IZQUIERDA, 140, '26px')
  c.items.forEach((item, i) => {
    const y = 132 + i * 38
    // Casilla dibujada: llena = comprado. No depende de símbolos de la fuente.
    caja(COLORES.tinta, IZQUIERDA, y - 19, 20, 20)
    if (!item.comprado) caja(COLORES.niebla, IZQUIERDA + 3, y - 16, 14, 14)
    texto(item.nombre, IZQUIERDA + 34, y, '26px')
    texto(item.precio, DERECHA, y, 'bold 26px', COLORES.tinta, 'right')
  })
  if (c.otros > 0) texto(`y ${c.otros} más`, IZQUIERDA + 34, 322, '22px')

  const totales = [
    ['Gastado', c.gastado, COLORES.tinta], ['Falta comprar', c.pendiente, COLORES.tinta], ['Ahorro', c.ahorro, COLORES.rinde],
  ] as const
  totales.forEach(([nombre, monto, color], i) => {
    const x = IZQUIERDA + i * 232
    texto(nombre, x, 360, '20px')
    texto(dinero(monto), x, 398, 'bold 34px', color)
  })

  caja(COLORES.tinta, 0, TARJETA.alto - 80, TARJETA.ancho, 80)
  texto(FIRMA, IZQUIERDA, TARJETA.alto - 30, 'bold 28px', COLORES.percha)
}
