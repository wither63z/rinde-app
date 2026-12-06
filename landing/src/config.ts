/** Enlaces y estado de entrega. Cambiar aquí cuando exista el APK o el despliegue. */
export const ENLACES = {
  /** Ruta de la app web (en dev: http://localhost:5173/). */
  app: '../',
  /** null mientras el APK no se haya probado en un celular real. */
  apk: null as string | null,
  repo: 'https://github.com/wither63z/rinde-app',
}

export const MOTIVO_SIN_APK = 'El APK se publicará cuando lo probemos en un celular Android real.'

export const EQUIPO = [
  { nombre: 'William', rol: 'Arquitectura, lectura de etiquetas con IA, cálculo y Supabase' },
  { nombre: 'María', rol: 'Identidad visual, ícono y proyecto de Supabase' },
] as const
