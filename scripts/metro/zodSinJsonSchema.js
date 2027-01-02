// Zod prepara estos dos métodos en cada esquema aunque nadie los llame: deben existir y fallar solo al usarse.
const metodo = () => () => {
  throw new Error('JSON Schema no está en el paquete web: ver scripts/metro/recortesWeb.cjs')
}
export const createToJSONSchemaMethod = metodo
export const createStandardJSONSchemaMethod = metodo
