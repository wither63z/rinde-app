/** Normaliza para búsqueda sin tildes ni mayúsculas: "Detergénte LÍQUIDO" -> "detergente liquido". */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Palabras normalizadas de un texto, sin signos: "Café, 2 kg" -> ["cafe", "2", "kg"]. */
export function palabrasDe(texto: string): string[] {
  return normalizeText(texto).split(/[^a-z0-9]+/).filter(Boolean)
}
