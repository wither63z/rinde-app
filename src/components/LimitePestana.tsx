import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  /** Nombre visible de la pestaña, p. ej. «el Radar». */
  nombre: string
  children: ReactNode
}

/**
 * Entrada: una pestaña · Proceso: si falla al dibujarse, muestra un aviso en lugar de dejar la app
 * en blanco · Salida: botón «Intentar de nuevo» que vuelve a montar solo esa pestaña.
 */
export class LimitePestana extends Component<Props, { fallo: boolean }> {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Rinde] error en la pestaña', error.message, info.componentStack)
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <section role="alert" className="panel-rinde space-y-3">
        <h2 className="titular text-xl">Algo falló en {this.props.nombre}</h2>
        <p className="text-gris">Tus datos guardados siguen en este dispositivo. Puedes intentarlo otra vez.</p>
        <button type="button" className="boton-rinde" onClick={() => this.setState({ fallo: false })}>Intentar de nuevo</button>
      </section>
    )
  }
}
