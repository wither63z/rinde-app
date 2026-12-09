import { createContext, useContext } from 'react'

export interface FotoExpo {
  base64: string
  mimeType: string
}

export const EntornoExpo = createContext<{
  online?: boolean
  tomarFoto?: () => Promise<FotoExpo | null>
} | null>(null)

export const useEntornoExpo = () => useContext(EntornoExpo)
