import { useEffect } from 'react'
import { useRouter } from 'expo-router'
import { Landing } from '../landing/src/Landing'
import { haySesionGuardada } from '../landing/src/sesionGuardada'
import '../src/expo/archivo.generated.css'
import '../landing/src/landing.css'
import '../landing/src/temas.css'
import { GUION_TEMA } from '../landing/src/temas'

export default function Index() {
  const router = useRouter()
  useEffect(() => {
    if (haySesionGuardada()) router.replace('/app')
  }, [router])
  // Los colores de la landing no deben pasar a la app si se entra sin recargar.
  useEffect(() => () => { delete document.documentElement.dataset.tema }, [])
  return <><script dangerouslySetInnerHTML={{ __html: GUION_TEMA }} /><Landing /></>
}
