import * as Haptics from 'expo-haptics'
import type { Toque } from '../services/vibracion'
import { fetch } from 'expo/fetch'
import * as ImagePicker from 'expo-image-picker'
import { configuracionPublica } from '../services/configPublica'
import { BUCKET_FOTOS, MAX_FOTO_BYTES } from '../services/storageFotos'
import { ORIGEN_OFF } from '../services/openFoodFacts'
import { DESTINO_AJENO, type PeticionNativa, type RespuestaNativa } from '../services/transporte'

/** Entrada: solicitud del DOM · Proceso: limita destinos al proyecto de Rinde · Salida: HTTP serializable. */
export async function solicitarNativo(request: PeticionNativa): Promise<RespuestaNativa> {
  const url = new URL(request.url)
  const supabase = configuracionPublica.supabaseUrl
  const mismoSupabase = Boolean(supabase && url.origin === new URL(supabase).origin)
  const esSupabase = mismoSupabase && url.pathname.startsWith('/rest/v1/')
  const fotoRuta = url.pathname.split('/')
  const esFoto = mismoSupabase && request.metodo === 'POST' && !url.search && fotoRuta.length === 7
    && url.pathname.startsWith(`/storage/v1/object/${BUCKET_FOTOS}/`)
    && /^[\w-]+$/.test(fotoRuta[5] ?? '') && /^[a-f0-9-]{36}\.jpg$/i.test(fotoRuta[6] ?? '')
    && new Headers(request.cabeceras).get('content-type') === 'image/jpeg'
  // Lectura de fotos y Rindi (POST) y boletín del Radar (GET), todos en el mismo Worker.
  const gemini = configuracionPublica.geminiEndpoint ? new URL(configuracionPublica.geminiEndpoint) : null
  const ruta = gemini && url.origin === gemini.origin ? url.pathname : ''
  const esGemini = (url.href === configuracionPublica.geminiEndpoint && request.metodo === 'POST') ||
    (ruta === gemini?.pathname.replace(/\/scan\/?$/, '/guia') && request.metodo === 'POST') ||
    (ruta === gemini?.pathname.replace(/\/scan\/?$/, '/boletin') && request.metodo === 'GET')
  // Open Food Facts: solo lectura de fichas (nombre y cantidad), sin datos de la persona.
  const esOff = url.origin === ORIGEN_OFF && url.pathname.startsWith('/api/v2/product/') && request.metodo === 'GET'
  if (url.protocol !== 'https:' || url.username || url.password || (!esSupabase && !esGemini && !esOff && !esFoto)) {
    throw new Error(DESTINO_AJENO)
  }
  let binario: Uint8Array<ArrayBuffer> | undefined
  if (esFoto) {
    const base64 = request.cuerpoBase64
    if (!base64 || base64.length > Math.ceil(MAX_FOTO_BYTES / 3) * 4) throw new Error('Foto inválida')
    binario = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
    if (binario.byteLength > MAX_FOTO_BYTES) throw new Error('La foto pesa demasiado')
  } else if (request.cuerpoBase64 !== undefined) {
    throw new Error(DESTINO_AJENO)
  }
  const response = await fetch(url.href, {
    method: request.metodo,
    headers: request.cabeceras,
    body: binario ?? request.cuerpo ?? undefined,
    redirect: 'error',
  })
  return {
    estado: response.status,
    cabeceras: [...response.headers.entries()],
    cuerpo: [204, 205, 304].includes(response.status) ? null : await response.text(),
  }
}

/** La foto llega a la vista web, que la reduce a ≤ 1024 px (lib/imagen.ts) antes de enviarla a la IA. */
export async function tomarFotoExpo(origen: 'camara' | 'galeria' = 'camara') {
  const opciones = { mediaTypes: ['images'], quality: 0.6, base64: true } satisfies ImagePicker.ImagePickerOptions
  let foto: ImagePicker.ImagePickerResult
  if (origen === 'galeria') {
    // El selector de fotos del sistema no necesita permiso en Android.
    foto = await ImagePicker.launchImageLibraryAsync(opciones)
  } else {
    const permiso = await ImagePicker.requestCameraPermissionsAsync()
    if (!permiso.granted) throw new Error('Permiso de cámara no concedido')
    foto = await ImagePicker.launchCameraAsync(opciones)
  }
  const imagen = foto.assets?.[0]
  return imagen?.base64 ? { base64: imagen.base64, mimeType: imagen.mimeType ?? 'image/jpeg' } : null
}

/** Entrada: tipo de toque · Proceso: expo-haptics nativo (Taptic Engine en iPhone) · Salida: toque corto (errores ignorados). */
export async function vibrarNativo(toque: Toque): Promise<void> {
  const H = Haptics
  const accion = {
    seleccion: () => H.selectionAsync(),
    leve: () => H.impactAsync(H.ImpactFeedbackStyle.Light),
    medio: () => H.impactAsync(H.ImpactFeedbackStyle.Medium),
    exito: () => H.notificationAsync(H.NotificationFeedbackType.Success),
    aviso: () => H.notificationAsync(H.NotificationFeedbackType.Warning),
    error: () => H.notificationAsync(H.NotificationFeedbackType.Error),
  }[toque]
  return accion().catch(() => {})
}
