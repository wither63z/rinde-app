/**
 * Entrada: navegador web en producción · Proceso: registra /sw.js (caché de la app, fuente e íconos)
 * · Salida: nada. No se usa en desarrollo (evita CSS viejo) ni dentro de la app Android.
 */
export function registrarServiceWorker(): void {
  if (process.env.NODE_ENV !== 'production') return
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  if (!/^https?:$/.test(window.location.protocol)) return
  void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => undefined)
}
