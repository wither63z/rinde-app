/**
 * Entrada: fotos ya comprimidas (base64) · Proceso: FNV-1a de 32 bits dos veces (con semillas distintas)
 * sobre tipo + contenido de cada foto, en orden · Salida: huella hexadecimal de 16 caracteres
 * Rápido y sin dependencias; basta para reconocer la MISMA foto, no es criptográfico.
 */
export function huellaFotos(fotos: readonly { base64: string; mimeType: string }[]): string {
  let a = 0x811c9dc5
  let b = 0x01000193 ^ 0x9e3779b9
  const mezclar = (texto: string) => {
    for (let i = 0; i < texto.length; i++) {
      const c = texto.charCodeAt(i)
      a = Math.imul(a ^ c, 0x01000193) >>> 0
      b = Math.imul(b ^ c, 0x01000193 + 2) >>> 0
    }
  }
  for (const f of fotos) mezclar(`${f.mimeType}|${f.base64.length}|${f.base64}#`)
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')
}

/** Límite del Worker (server/scanContract.ts): cada foto en base64 hasta 2 000 000 caracteres. */
export const MAX_CARACTERES_FOTO = 2_000_000

/** ¿Las fotos caben en una petición? Se comprueba antes de gastar datos móviles en enviarlas. */
export function cabenEnPeticion(fotos: readonly { base64: string }[]): boolean {
  return fotos.every((f) => f.base64.length <= MAX_CARACTERES_FOTO)
}
