import { GoogleGenAI } from '@google/genai'
import { PROMPT, buildResponseJsonSchema } from '../../server/scanContract.ts'
import { cacheBoletin, handleBoletin, type BoletinDeps } from './boletinHandler.ts'
import { PROMPT_BOLETIN } from './boletinNoticias.ts'
import { leerFeeds } from './boletinRss.ts'
import { ESQUEMA_GUIA, SISTEMA_GUIA, handleGuia } from './guiaHandler.ts'
import { CABECERAS_SEGURIDAD, atender, corsHeaders, json } from './respuestas.ts'
import { handleScan, type ScanDeps } from './scanHandler.ts'

/**
 * Cloudflare Worker de producción para Gemini. Configuración en worker/wrangler.toml.
 * Secretos (nunca en git): GEMINI_API_KEY, SUPABASE_ANON_KEY → `npx wrangler secret put …`.
 */
export interface Env {
  GEMINI_API_KEY: string
  GEMINI_MODEL?: string
  SUPABASE_URL: string
  SUPABASE_ANON_KEY: string
  /** Lista separada por comas, ej. "https://rinde.pages.dev,https://localhost,capacitor://localhost" */
  ALLOWED_ORIGINS: string
}

function supabaseHeaders(env: Env, token: string): Record<string, string> {
  return { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
}

export function createDeps(env: Env): ScanDeps {
  const base = env.SUPABASE_URL.replace(/\/+$/, '')
  return {
    async verifyUser(token) {
      // Supabase valida el token de Clerk (proveedor externo) y devuelve su `sub` (migración 0007).
      const r = await fetch(`${base}/rest/v1/rpc/usuario_actual`, {
        method: 'POST',
        headers: { ...supabaseHeaders(env, token), 'Content-Type': 'application/json' },
        body: '{}',
      })
      if (!r.ok) return null
      const id: unknown = await r.json()
      return typeof id === 'string' && id !== '' ? id : null
    },

    async consumeQuota(token) {
      // RPC con el token de Clerk: usuario_actual() identifica a quién descontar (migración 0007).
      const r = await fetch(`${base}/rest/v1/rpc/consume_gemini_quota`, {
        method: 'POST',
        headers: { ...supabaseHeaders(env, token), 'Content-Type': 'application/json' },
        body: '{}',
      })
      return r.ok && (await r.json()) === true
    },

    async generate(body, signal) {
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
      const result = await ai.models.generateContent({
        model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        contents: [
          {
            role: 'user',
            parts: [{ text: PROMPT }, ...body.images.map(({ base64, mimeType }) => ({ inlineData: { data: base64, mimeType } }))],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: buildResponseJsonSchema(),
          temperature: 0,
          abortSignal: signal,
        },
      })
      return result.text ?? ''
    },
  }
}

/** Boletín: titulares RSS de medios de Ecuador; si no hay, noticias con Google Search (fuentes verificadas). */
function boletinDeps(env: Env): BoletinDeps {
  return {
    ahora: () => new Date(),
    titulares: (signal) => leerFeeds(fetch, signal),
    async investigar(signal) {
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
      const r = await ai.models.generateContent({
        model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        contents: [{ role: 'user', parts: [{ text: PROMPT_BOLETIN }] }],
        config: { tools: [{ googleSearch: {} }], temperature: 0.2, maxOutputTokens: 1200, abortSignal: signal },
      })
      const chunks = r.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []
      const fuentes = chunks.flatMap((c) => (c.web?.uri && c.web.title ? [{ titulo: c.web.title, uri: c.web.uri }] : []))
      return { texto: r.text ?? '', fuentes }
    },
  }
}

/** Rindi: instrucción de sistema cerrada, JSON estricto y como máximo 220 tokens de salida. */
async function responderGuia(env: Env, mensaje: string, signal: AbortSignal): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
  const r = await ai.models.generateContent({
    model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    contents: [{ role: 'user', parts: [{ text: mensaje }] }],
    config: { systemInstruction: SISTEMA_GUIA, responseMimeType: 'application/json', responseJsonSchema: ESQUEMA_GUIA, temperature: 0.2, maxOutputTokens: 220, abortSignal: signal },
  })
  return r.text ?? ''
}

/** GET cacheado con la Cache API: el boletín se regenera como mucho una vez cada 2 h por centro de datos. */
async function boletinCacheado(request: Request, env: Env, allowedOrigins: string[]): Promise<Response> {
  if (request.method !== 'GET') return handleBoletin(request, boletinDeps(env), { allowedOrigins })
  const origen = request.headers.get('origin')
  // Antes de leer la caché o los RSS: un origen ajeno no debe gastar nada.
  if (origen && !allowedOrigins.includes(origen)) return json(403, { error: 'Origen no permitido.' })
  const cache = (caches as unknown as { default: Cache }).default
  const clave = new Request(new URL('/api/gemini/boletin', request.url).toString())
  const guardado = await cache.match(clave)
  console.log(JSON.stringify({ evento: 'boletin_cache', acierto: Boolean(guardado) }))
  const base = guardado ?? (await handleBoletin(new Request(clave), boletinDeps(env), { allowedOrigins }))
  if (!guardado && base.status === 200) await cache.put(clave, base.clone())
  const r = new Response(base.body, base)
  if (origen) {
    r.headers.set('Access-Control-Allow-Origin', origen)
    r.headers.set('Vary', 'Origin')
  }
  // También aquí: una copia guardada por una versión anterior no las trae.
  for (const [nombre, valor] of Object.entries(CABECERAS_SEGURIDAD)) r.headers.set(nombre, valor)
  r.headers.set('Cache-Control', cacheBoletin(r.status))
  return r
}

const RUTAS = ['/api/gemini/scan', '/api/gemini/boletin', '/api/gemini/guia']

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (!RUTAS.includes(pathname)) return json(404, { error: 'No encontrado.' })
    const cfg = { allowedOrigins: (env.ALLOWED_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean) }
    return atender(request, cfg, async () => {
      if (!env.GEMINI_API_KEY || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
        return json(503, { error: 'Servicio no configurado.' }, corsHeaders(request.headers.get('origin'), cfg))
      }
      if (pathname === '/api/gemini/boletin') return boletinCacheado(request, env, cfg.allowedOrigins)
      if (pathname === '/api/gemini/guia') return handleGuia(request, { ...createDeps(env), responder: (m, signal) => responderGuia(env, m, signal) }, cfg)
      return handleScan(request, createDeps(env), cfg)
    })
  },
}
