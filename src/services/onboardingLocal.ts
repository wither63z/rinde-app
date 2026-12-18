import { z } from 'zod'

/** Bienvenida de 3 pasos: se guarda solo que ya se vio o se descartó (rinde:onboarding:v1). */
export const CLAVE_ONBOARDING = 'rinde:onboarding:v1'
const vistoSchema = z.object({ visto: z.literal(true) })

export function onboardingVisto(): boolean {
  try {
    const crudo = localStorage.getItem(CLAVE_ONBOARDING)
    return crudo !== null && vistoSchema.safeParse(JSON.parse(crudo)).success
  } catch {
    return true
  }
}

export function marcarOnboardingVisto(): void {
  try {
    localStorage.setItem(CLAVE_ONBOARDING, JSON.stringify({ visto: true }))
  } catch {
    // Sin almacenamiento (modo privado): la bienvenida solo se cierra en esta visita.
  }
}
