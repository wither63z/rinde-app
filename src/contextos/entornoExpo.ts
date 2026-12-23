import { createContext, useContext } from 'react'

export interface FotoExpo {
  base64: string
  mimeType: string
}

export type OrigenFoto = 'camara' | 'galeria'

export const EntornoExpo = createContext<{
  online?: boolean
  /** Cámara por defecto; «galeria» abre el selector de fotos del teléfono. */
  tomarFoto?: (origen?: OrigenFoto) => Promise<FotoExpo | null>
} | null>(null)

export const useEntornoExpo = () => useContext(EntornoExpo)
