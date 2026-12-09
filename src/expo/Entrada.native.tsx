import { ClerkProvider, useAuth, useUser } from '@clerk/expo'
import { AuthView } from '@clerk/expo/native-components'
import { tokenCache } from '@clerk/expo/token-cache'
import { useNetworkState } from 'expo-network'
import { useState } from 'react'
import { ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { configuracionPublica } from '../services/configPublica'
import ContenidoNativo from './ContenidoNativo'
import { solicitarNativo, tomarFotoExpo } from './serviciosNativos'

const clave = configuracionPublica.clerk
const anonimo = async () => null
const sinAccion = async () => {}

function SesionNativa() {
  const { isLoaded, getToken, signOut } = useAuth()
  const { user } = useUser()
  const red = useNetworkState()
  const conectado = red.isConnected ?? true
  const [ingreso, setIngreso] = useState(true)

  if (conectado && !isLoaded) return <ActivityIndicator accessibilityLabel="Cargando sesión" />
  if (conectado && !user && ingreso) return <AuthView isDismissible onDismiss={() => setIngreso(false)} />
  return (
    <ContenidoNativo
      usaClerk online={conectado}
      usuario={user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? null, nombre: user.fullName } : null}
      obtenerToken={() => getToken()}
      ingresar={async () => setIngreso(true)}
      salir={async () => { await signOut(); setIngreso(true) }}
      solicitar={solicitarNativo}
      tomarFoto={tomarFotoExpo}
    />
  )
}

function Contenido() {
  const red = useNetworkState()
  if (!clave) return <ContenidoNativo usaClerk={false} online={red.isConnected} usuario={null}
    obtenerToken={anonimo} ingresar={sinAccion} salir={sinAccion} solicitar={solicitarNativo} tomarFoto={tomarFotoExpo} />
  return <ClerkProvider publishableKey={clave} tokenCache={tokenCache}><SesionNativa /></ClerkProvider>
}

export default function Entrada() {
  return <SafeAreaView style={{ flex: 1, backgroundColor: '#edf1ee' }}><Contenido /></SafeAreaView>
}
