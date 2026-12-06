import type { PriceAlert } from '../types/repositorio'

/** Ejemplos ficticios de la semana, disponibles solo en el repositorio de demostración. */
export function demoAlerts(now = Date.now()): PriceAlert[] {
  const entries = [
    { product_name: 'Detergente Demo 900 ml', category: 'limpieza', alert_type: 'oferta_falsa',
      description: 'El formato marcado como ahorro cuesta más por mililitro que el envase regular.' },
    { product_name: 'Café Demo 450 g', category: 'despensa', alert_type: 'reduflacion',
      description: 'El precio se mantiene y el contenido bajó de 500 a 450 gramos.',
      previous_quantity: 500, current_quantity: 450, unit: 'g' },
    { product_name: 'Pilas Demo AA', category: 'ferreteria', alert_type: 'oferta_falsa',
      description: 'El paquete promocional sale más caro por pila que el paquete habitual.' },
    { product_name: 'Champú Demo 350 ml', category: 'cuidado_personal', alert_type: 'reduflacion',
      description: 'La presentación incluye 50 ml menos por el mismo precio.',
      previous_quantity: 400, current_quantity: 350, unit: 'ml' },
  ] as const
  return entries.map((entry, index) => {
    const date = new Date(now - (index + 1) * 86_400_000).toISOString()
    return {
      ...entry,
      id: `demo-alert-${index + 1}`,
      created_at: date,
      verified_at: date,
      status: 'verificado',
    }
  })
}
