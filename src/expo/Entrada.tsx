import { Acceso } from '../features/legal/Terminos'
import { useSyncExternalStore } from 'react'
import './archivo.generated.css'
import '../index.css'
import App from '../App'
import { ProveedorSesion } from '../features/sesion/ProveedorSesion'

const suscribir = () => () => {}
const enNavegador = () => true
const enServidor = () => false

export default function Entrada() {
  const interactiva = useSyncExternalStore(suscribir, enNavegador, enServidor)
  if (!interactiva) return <main role="status" className="p-4">Cargando Rinde…</main>
  return <Acceso><ProveedorSesion><App /></ProveedorSesion></Acceso>
}
