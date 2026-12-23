import { Component, type ReactNode } from 'react'

interface Props {
  /** Nombre visible, p. ej. «el buscador». */
  nombre: string
  children: ReactNode
  /** true: si falla, desaparece sin aviso (piezas de adorno o que tienen otra entrada). */
  silencioso?: boolean
}

/**
 * Entrada: un bloque de pantalla · Proceso: si falla al dibujarse, se aísla · Salida: el resto de la
 * pantalla sigue; en su lugar queda un aviso con «Reintentar» (o nada, si es silencioso).
 */
export class LimiteBloque extends Component<Props, { fallo: boolean }> {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  componentDidCatch(error: Error) {
    console.warn(`[Rinde] falló ${this.props.nombre}`, error.message)
  }

  render() {
    if (!this.state.fallo) return this.props.children
    if (this.props.silencioso) return null
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4 text-sm shadow-[0_0_0_1px_var(--color-borde)]">
        <p>No disponible por ahora: {this.props.nombre}. Lo demás sigue funcionando.</p>
        <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => this.setState({ fallo: false })}>Reintentar</button>
      </div>
    )
  }
}
