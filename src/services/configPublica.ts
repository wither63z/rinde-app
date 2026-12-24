import appConfig from '../../app.json'

/** Configuración publicable. Expo sustituye estas referencias al compilar. */
export const configuracionPublica = {
  version: appConfig.expo.version,
  clerk: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? '',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '',
  supabaseAnon: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '',
  geminiEndpoint: process.env.EXPO_PUBLIC_GEMINI_ENDPOINT?.trim() ?? '',
  mock: process.env.EXPO_PUBLIC_USE_MOCK === 'true',
}

/**
 * Bloques secundarios de Escáner y Radar. Cambiar aquí enciende o apaga cada bloque en toda la app
 * (lo lee src/services/featureRegistry.ts). Valores fijos, sin variables de entorno.
 */
export const banderasModulos = {
  tuAhorroReal: true,
  pulsoPercha: true,
  listaPresupuesto: true,
  casosSinInternet: true,
  radarResumen: true,
  radarHistorial: true,
  radarAlertas: true,
  radarReportar: true,
} as const
