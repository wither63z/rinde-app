import { useEffect } from 'react'
import { useRouter } from 'expo-router'
import { Landing } from '../landing/src/Landing'
import { haySesionGuardada } from '../landing/src/sesionGuardada'
import '../src/expo/archivo.generated.css'
import '../landing/src/landing.css'

export default function Index() {
  const router = useRouter()
  useEffect(() => {
    if (haySesionGuardada()) router.replace('/app')
  }, [router])
  return <Landing />
}
