import * as Haptics from 'expo-haptics'
import type { Toque } from '../services/vibracion'
import { fetch } from 'expo/fetch'
import * as ImagePicker from 'expo-image-picker'
import { configuracionPublica } from '../services/configPublica'
import { ORIGEN_OFF } from '../services/openFoodFacts'
import { DESTINO_AJENO, type PeticionNativa, type RespuestaNativa } from '../services/transporte'

/** Entrada: solicitud del DOM · Proceso: limita destinos al proyecto de Rinde · Salida: HTTP serializable. */
export async function solicitarNativo(request: PeticionNativa): Promise<RespuestaNativa> {
  const url = new URL(request.url)
  const supabase = configuracionPublica.supabaseUrl
  const esSupabase = supabase && url.origin === new URL(supabase).origin && url.pathname.startsWith('/rest/v1/')
  // Lectura de fotos y Rindi (POST) y boletín del Radar (GET), todos en el mismo Worker.
  const gemini = configuracionPublica.geminiEndpoint ? new URL(configuracionPublica.geminiEndpoint) : null
  const ruta = gemini && url.origin === gemini.origin ? url.pathname : ''
  const esGemini = (url.href === configuracionPublica.geminiEndpoint && request.metodo === 'POST') ||
    (ruta === gemini?.pathname.replace(/\/scan\/?$/, '/guia') && request.metodo === 'POST') ||
    (ruta === gemini?.pathname.replace(/\/scan\/?$/, '/boletin') && request.metodo === 'GET')
  // Open Food Facts: solo lectura de fichas (nombre y cantidad), sin datos de la persona.
  const esOff = url.origin === ORIGEN_OFF && url.pathname.startsWith('/api/v2/product/') && request.metodo === 'GET'
  if (url.protocol !== 'https:' || url.username || url.password || (!esSupabase && !esGemini && !esOff)) {
    throw new Error(DESTINO_AJENO)
  }
  const response = await fetch(url.href, {
    method: request.metodo,
    headers: request.cabeceras,
    body: request.cuerpo ?? undefined,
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
