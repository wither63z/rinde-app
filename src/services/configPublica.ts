/** Configuración publicable. Expo sustituye estas referencias al compilar. */
export const configuracionPublica = {
  clerk: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? '',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '',
  supabaseAnon: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '',
  geminiEndpoint: process.env.EXPO_PUBLIC_GEMINI_ENDPOINT?.trim() ?? '',
  mock: process.env.EXPO_PUBLIC_USE_MOCK === 'true',
}
