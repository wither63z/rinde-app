import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../../../src/App'
import { SesionContext } from '../../../src/contextos/sesion'
import { registrarToken } from '../../../src/services/tokenSesion'
import '../../../src/index.css'

// Cuentas ficticias sin Clerk; el navegador intercepta cada operación de datos.
type Cuenta = 'ana_demo' | 'beto_demo'
registrarToken(async () => 'ana_demo')
export function Fixture() {
  const [cuenta, cambiar] = useState<Cuenta>('ana_demo')
  return <SesionContext.Provider value={{ clerk: true, cargando: false, usuario: { id: cuenta, nombre: cuenta, email: null } }}>
    <App />
    <button type="button" onClick={() => { registrarToken(async () => 'beto_demo'); cambiar('beto_demo') }}>Prueba: cambiar a Beto</button>
  </SesionContext.Provider>
}
createRoot(document.getElementById('root')!).render(<Fixture />)
