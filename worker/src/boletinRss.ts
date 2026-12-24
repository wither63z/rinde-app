import { porTurno } from './turnosBoletin.ts'
import { diaEn } from '../../src/lib/fechaNoticia.ts'
import { boletinSchema, type Boletin, type NotaBoletin } from '../../src/schemas/boletin.schemas.ts'

/** Feeds probados el 15/12/2026 (HTTP 200). Solo se usan titular, entradilla del medio, fecha y enlace. */
export const FEEDS_RSS = [
  { nombre: 'eluniverso.com', url: 'https://www.eluniverso.com/arc/outboundfeeds/rss/?outputType=xml' },
  { nombre: 'elcomercio.com', url: 'https://www.elcomercio.com/feed/' },
  { nombre: 'bce.fin.ec', url: 'https://www.bce.fin.ec/feed/' },
  { nombre: 'ecuadorencifras.gob.ec', url: 'https://www.ecuadorencifras.gob.ec/feed/' },
  // Feeds comprobados por Codex (18/12/2026): más medios y secciones de economía y sociedad.
  { nombre: 'primicias.ec', url: 'https://www.primicias.ec/rss/economia.xml' },
  { nombre: 'primicias.ec', url: 'https://www.primicias.ec/rss/sociedad.xml' },
  { nombre: 'elmercurio.com.ec', url: 'https://elmercurio.com.ec/feed/' },
  { nombre: 'elcomercio.com', url: 'https://www.elcomercio.com/categoria/actualidad/negocios/feed/' },
] as const

export interface ItemRss { medio: string; titulo: string; enlace: string; fecha: Date; entradilla: string }

const MAX_EDAD_DIAS = 7
/** Sucesos que pueden mencionar un supermercado o un precio pero no ayudan a comprar. */
const AJENAS = /\b(drogas?|asesinato|prisi[oó]n|narcotr[aá]fico|extorsi[oó]n|robo|crimen)\b/i
const PALABRAS = /\b(precios?|iva|canasta|inflaci[oó]n|combustibles?|gasolina|di[eé]sel|arancel(es)?|consumidor(es)?|supermercados?|tarifas?|subsidios?|ipc|alimentos?|costo de vida|descuentos?|canastas? b[áa]sicas?|salario b[áa]sico|panader[íi]as?|productos de primera necesidad|facturas? de (?:luz|agua)|horarios? de (?:atención de )?(?:los )?(?:centros comerciales|mercados)|compras? (?:de|en|por)|gastos? personales|ahorro familiar|ahorrar para|d[eé]cimo (?:tercer|cuarto) sueldo|centros comerciales|ventas? de (?:arroz|pan|leche|huevos)|pedidos de (?:pavo|cerdo)|pavo para (?:navidad|nochebuena))\b/i

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
function texto(crudo: string): string {
  return crudo
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, e: string) => ENTIDADES[e.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
}
const campo = (item: string, tag: string) => texto(item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))?.[1] ?? '')

/** Entrada: XML de un feed · Proceso: extrae cada <item> sin dependencias · Salida: ítems con fecha válida y enlace https. */
export function leerFeed(xml: string, medio: string): ItemRss[] {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].flatMap(([item]) => {
    const enlace = campo(item, 'link')
    const fecha = new Date(campo(item, 'pubDate'))
    const titulo = campo(item, 'title')
    if (!enlace.startsWith('https://') || Number.isNaN(fecha.getTime()) || titulo.length < 3) return []
    return [{ medio, titulo, enlace, fecha, entradilla: campo(item, 'description') }]
  })
}

const VACIAS = new Set(['de', 'la', 'el', 'en', 'por', 'con', 'para', 'los', 'las', 'del', 'que', 'un', 'una', 'y', 'a', 'se', 'al'])
/** Palabras significativas de un titular, sin tildes ni conectores. */
export const palabras = (t: string) => new Set(t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((p) => p.length > 2 && !VACIAS.has(p)))
/** Dos titulares hablan de lo mismo si comparten al menos la mitad de sus palabras significativas. */
export function mismoTema(a: Set<string>, b: Set<string>): boolean {
  const comunes = [...a].filter((p) => b.has(p)).length
  return comunes > 0 && comunes / Math.min(a.size, b.size) >= 0.5
}
export const MAX_NOTAS = 8
const tema = (t: string): NotaBoletin['tema'] => (/precio|inflaci|canasta|ipc|iva|arancel|combustible|gasolina|di[eé]sel/i.test(t) ? 'precios' : /ahorr|descuento|subsidio/i.test(t) ? 'ahorro' : 'consumo')
const recortar = (t: string, max: number) => (t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`)

/** El día es el de Ecuador; si el reloj del medio va adelantado, cuenta la hora actual. */
function fechas(publicada: Date, ahora: Date) {
  const momento = publicada > ahora ? ahora : publicada
  return { fecha: diaEn(momento), publicada: momento.toISOString() }
}

/**
 * Entrada: ítems de todos los feeds y la hora actual
 * Proceso: solo temas de compra (palabras clave), de los últimos 7 días, sin titulares del mismo tema, más nuevas primero, de medios distintos
 * Salida: boletín con hasta 8 titulares enlazados (origen rss), o null si no queda ninguno
 */
export function elegirNoticias(items: readonly ItemRss[], ahora: Date): Boletin | null {
  const limite = ahora.getTime() - MAX_EDAD_DIAS * 86_400_000
  const vistos: Set<string>[] = []
  const enlaces = new Set<string>()
  const unicas = [...items]
    .filter((i) => PALABRAS.test(i.titulo) && !AJENAS.test(i.titulo) && i.fecha.getTime() >= limite && i.fecha.getTime() <= ahora.getTime() + 3_600_000)
    .sort((a, b) => b.fecha.getTime() - a.fecha.getTime())
    .filter((i) => {
      const k = palabras(i.titulo)
      const enlace = i.enlace.split(/[?#]/)[0] ?? i.enlace
      if (vistos.some((v) => mismoTema(v, k)) || enlaces.has(enlace)) return false
      vistos.push(k)
      enlaces.add(enlace)
      return true
    })
  // Fija la más reciente y rota el resto cada 2 h, con máximo 3 notas por medio.
  const notas = porTurno(unicas, ahora, MAX_NOTAS, 3)
    .map((i, n) => ({
      id: `r${n + 1}`,
      titulo: recortar(i.titulo, 100),
      resumen: recortar(i.entradilla.length >= 10 ? i.entradilla : `Nota de ${i.medio}. Ábrela para leerla completa.`, 300),
      tema: tema(i.titulo),
      ...fechas(i.fecha, ahora),
      fuente: { nombre: i.medio, url: i.enlace },
    }))
  const r = boletinSchema.safeParse({ generado: ahora.toISOString(), origen: 'rss', notas })
  return r.success ? r.data : null
}

/** Descarga los feeds en paralelo; un feed caído no tumba a los demás. */
export async function leerFeeds(fetcher: typeof fetch, signal: AbortSignal): Promise<ItemRss[]> {
  const res = await Promise.allSettled(FEEDS_RSS.map(async (f) => {
    const t0 = Date.now()
    try {
      const r = await fetcher(f.url, { signal, headers: { 'User-Agent': 'RindeBoletin/1.0 (+https://github.com/wither63z/rinde-app)' } })
      const items = r.ok ? leerFeed(await r.text(), f.nombre) : []
      // Diagnóstico acotado: dominio, estado, tiempo y cantidad; nunca el cuerpo.
      console.log(JSON.stringify({ evento: 'boletin_feed', dominio: f.nombre, estado: r.status, ms: Date.now() - t0, items: items.length }))
      return items
    } catch (e) {
      console.log(JSON.stringify({ evento: 'boletin_feed', dominio: f.nombre, estado: e instanceof Error ? e.name : 'error', ms: Date.now() - t0, items: 0 }))
      throw e
    }
  }))
  return res.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
}
