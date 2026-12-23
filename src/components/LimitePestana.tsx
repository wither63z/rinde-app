import { Component, type ErrorInfo, type ReactNode } from 'react'
import { CargaError } from '../services/cargaDiferida'

interface Props {
  /** Nombre visible de la pestaña, p. ej. «el Radar». */
  nombre: string
  children: ReactNode
}

/**
 * Entrada: una pestaña (o la app entera) · Proceso: si falla, muestra un aviso en lugar de dejar la app en
 * blanco · Salida: «Intentar de nuevo» la vuelve a montar. Si lo que faltó fue descargar su archivo, recarga
 * la página: tras publicar una versión, el archivo anterior ya no existe y repetir la descarga no serviría.
 */
export class LimitePestana extends Component<Props, { error: Error | null; sinRed: boolean }> {
  state = { error: null, sinRed: false }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Rinde] error en la pestaña', error.message, info.componentStack)
  }

  reintentar = () => {
    if (!((this.state.error as Error | null) instanceof CargaError)) this.setState({ error: null, sinRed: false })
    else if (navigator.onLine === false) this.setState({ sinRed: true })
    else window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section role="alert" className="panel-rinde space-y-3">
        <h2 className="titular text-xl">Algo falló en {this.props.nombre}</h2>
        <p className="text-gris">Tus datos guardados siguen en este dispositivo. Puedes intentarlo otra vez.</p>
        {this.state.sinRed && <p className="font-semibold">Sin conexión. Conéctate a internet para terminar de cargar esta parte.</p>}
        <button type="button" className="boton-rinde" onClick={this.reintentar}>Intentar de nuevo</button>
      </section>
    )
  }
}
