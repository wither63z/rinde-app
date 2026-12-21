import { Acceso } from './features/legal/Terminos'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.tsx'
import { ProveedorSesion } from './features/sesion/ProveedorSesion'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Acceso>
      <ProveedorSesion><App /></ProveedorSesion>
    </Acceso>
  </StrictMode>,
)
