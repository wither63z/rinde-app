/** Enlaces y estado de entrega. Cambiar aquí cuando exista el APK o el despliegue. */
export const ENLACES = {
  /** Ruta de la app web (la landing vive en /). */
  app: '/app/',
  /** APK de prueba (debug), probado en emulador; falta prueba en un celular real. Lo copia `npm run deploy:web`. */
  apk: '/descargas/rinde-prueba.apk' as string | null,
  repo: 'https://github.com/wither63z/rinde-app',
}

export const MOTIVO_SIN_APK = 'El APK se publicará cuando lo probemos en un celular Android real.'

export const EQUIPO = [
  { nombre: 'William', rol: 'Arquitectura, lectura de etiquetas con IA, cálculo y Supabase' },
  { nombre: 'María', rol: 'Identidad visual, ícono y proyecto de Supabase' },
] as const
