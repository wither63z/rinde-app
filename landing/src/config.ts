/** Enlaces y estado de entrega. Cambiar aquí cuando exista el APK o el despliegue. */
export const ENLACES = {
  /** Ruta de la app web (la landing vive en /). */
  app: '/app/',
  /** APK de Android. La copia `npm run deploy:web`; también sale en GitHub Releases (Rinde.apk). */
  apk: '/descargas/Rinde.apk' as string | null,
  /** Enlace de TestFlight o App Store cuando exista. Mientras sea null, «Instalar en iPhone» abre la guía de Safari. */
  iphone: null as string | null,
  repo: 'https://github.com/wither63z/rinde-app',
}

export const MOTIVO_SIN_APK = 'El APK se publicará cuando lo probemos en un celular Android real.'

export const EQUIPO = [
  { nombre: 'William', rol: 'Arquitectura, lectura de etiquetas con IA, cálculo y Supabase' },
  { nombre: 'María', rol: 'Identidad visual, ícono y proyecto de Supabase' },
] as const
