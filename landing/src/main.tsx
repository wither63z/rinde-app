import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './landing.css'
import { Landing } from './Landing'
import { haySesionGuardada } from './sesionGuardada'

if (haySesionGuardada()) window.location.replace('/app/index.html')
else createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
)
