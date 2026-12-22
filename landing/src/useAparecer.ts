import { useEffect } from 'react'

/**
 * Entrada: los elementos marcados con `data-aparece` en la página
 * Proceso: los que aún están más abajo quedan en espera y entran una sola vez al llegar a la vista
 * Salida: nada; sin JavaScript o con movimiento reducido el contenido se ve completo desde el inicio
 */
export function useAparecer() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const elementos = [...document.querySelectorAll<HTMLElement>('[data-aparece]')]
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9)
    const observador = new IntersectionObserver((entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue
        target.removeAttribute('data-espera')
        observador.unobserve(target)
      }
      // El margen de arriba incluye lo que se saltó con un enlace del menú.
    }, { rootMargin: '100000px 0px -12% 0px' })
    for (const el of elementos) { el.setAttribute('data-espera', ''); observador.observe(el) }
    return () => { observador.disconnect(); for (const el of elementos) el.removeAttribute('data-espera') }
  }, [])
}
