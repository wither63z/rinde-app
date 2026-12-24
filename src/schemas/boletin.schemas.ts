import { z } from 'zod'

export const TEMAS_BOLETIN = ['precios', 'ahorro', 'consumo'] as const

/** Medio de donde sale la noticia (verificado contra los resultados de Google Search en el Worker). */
export const fuenteSchema = z.object({
  nombre: z.string().trim().min(3).max(80),
  url: z.url({ protocol: /^https$/ }).max(2000),
})

/** Tarjeta breve del boletín. Las noticias (origen ia) traen fuente y fecha; los consejos locales no. */
export const notaBoletinSchema = z.object({
  id: z.string().min(1).max(40),
  titulo: z.string().trim().min(3).max(100),
  resumen: z.string().trim().min(10).max(320),
  tema: z.enum(TEMAS_BOLETIN),
  /** Día de publicación en Ecuador. */
  fecha: z.iso.date().optional(),
  /** Momento exacto, si el medio lo da: la app muestra el día en la zona de quien lee. */
  publicada: z.iso.datetime().optional(),
  fuente: fuenteSchema.optional(),
})
export type NotaBoletin = z.infer<typeof notaBoletinSchema>

/** Respuesta del Worker (GET /api/gemini/boletin) y del respaldo local. */
export const boletinSchema = z.object({
  generado: z.iso.datetime(),
  /** ia = Gemini con búsqueda; rss = titulares de medios y fuentes oficiales; local = consejos escritos a mano. */
  origen: z.enum(['ia', 'rss', 'local']),
  notas: z.array(notaBoletinSchema).min(1).max(8),
}).refine((b) => b.origen === 'local' || b.notas.every((n) => n.fuente && n.fecha), { error: 'Cada noticia necesita fuente y fecha' })
export type Boletin = z.infer<typeof boletinSchema>
