import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './landing.css'
import { Landing } from './Landing'
import { debeIrALaApp } from './sesionGuardada'

// Con sesión iniciada (o dentro del APK) se pasa directo a la app.
if (debeIrALaApp()) window.location.replace('/app/index.html')
else createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
)
