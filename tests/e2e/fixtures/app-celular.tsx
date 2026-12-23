import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../../../src/App'
import { EntornoExpo } from '../../../src/contextos/entornoExpo'
import { SesionContext } from '../../../src/contextos/sesion'
import '../../../src/index.css'

/** La app con el entorno del celular: cámara sin permiso y sesión que llega después de abrir. Usuario ficticio. */
const usuario = { id: 'ana_demo', nombre: 'Ana Demo', email: 'ana@example.test' }
const camaraSinPermiso = async () => { throw new Error('Permiso de cámara no concedido') }

function Celular() {
  const [entro, setEntro] = useState(false)
  return (
    <EntornoExpo.Provider value={{ online: true, tomarFoto: camaraSinPermiso }}>
      <SesionContext.Provider value={{ clerk: true, cargando: !entro, usuario: entro ? usuario : null }}>
        <App />
        <button type="button" onClick={() => setEntro(true)}>Prueba: llega la sesión</button>
      </SesionContext.Provider>
    </EntornoExpo.Provider>
  )
}

const root = document.getElementById('root')
if (!root) throw new Error('Falta root')
createRoot(root).render(<Celular />)
