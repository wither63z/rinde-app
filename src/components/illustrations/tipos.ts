/** Props comunes de las ilustraciones: tamaño en px (ancho) y clases para alinear con el texto. */
export interface IlustracionProps {
  size?: number
  className?: string
  /** Texto alternativo; sin él la ilustración es decorativa (aria-hidden). */
  titulo?: string
}

export const a11y = (titulo?: string) =>
  titulo ? { role: 'img' as const, 'aria-label': titulo } : { 'aria-hidden': true as const }
