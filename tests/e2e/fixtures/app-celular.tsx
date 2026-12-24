import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../../../src/App'
import { EntornoExpo } from '../../../src/contextos/entornoExpo'
import { SesionContext } from '../../../src/contextos/sesion'
import { registrarToken } from '../../../src/services/tokenSesion'
import '../../../src/index.css'

/** La app con el entorno del celular: cámara sin permiso y sesión que se cambia con botones. Cuentas ficticias. */
const cuenta = (id: string) => ({ id, nombre: id, email: `${id}@example.test` })
const camaraSinPermiso = async () => { throw new Error('Permiso de cámara no concedido') }

/** undefined = Clerk todavía no responde; null = sin sesión. */
type Quien = 'ana_demo' | 'beto_demo' | null | undefined
const OPCIONES: [string, Quien][] = [['entra Ana', 'ana_demo'], ['entra Beto', 'beto_demo'], ['cierra sesión', null]]

function Celular() {
  const [quien, setQuien] = useState<Quien>(undefined)
  // Como en ClerkSesion: el token cambia antes que el contexto. Aquí el token es el nombre de la cuenta.
  const cambiar = (nuevo: Quien) => {
    registrarToken(nuevo ? async () => nuevo : null)
    setQuien(nuevo)
  }
  return (
    <EntornoExpo.Provider value={{ tomarFoto: camaraSinPermiso }}>
      <SesionContext.Provider value={{ clerk: true, cargando: quien === undefined, usuario: quien ? cuenta(quien) : null }}>
        <App />
        {OPCIONES.map(([texto, nuevo]) => <button key={texto} type="button" onClick={() => cambiar(nuevo)}>Prueba: {texto}</button>)}
      </SesionContext.Provider>
    </EntornoExpo.Provider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Falta root')
createRoot(root).render(<Celular />)
