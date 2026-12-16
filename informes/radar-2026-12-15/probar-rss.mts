// Prueba real de los feeds: npx tsx informes/radar-2026-12-15/probar-rss.mts
import { elegirNoticias, leerFeeds } from '../../worker/src/boletinRss.ts'
const items = await leerFeeds(fetch, AbortSignal.timeout(20000))
const b = elegirNoticias(items, new Date())
console.log('items leídos:', items.length, '· notas elegidas:', b?.notas.length ?? 0)
for (const n of b?.notas ?? []) console.log(n.fecha, n.fuente?.nombre, n.tema, '|', n.titulo)
