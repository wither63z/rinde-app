import { ClerkProvider, useAuth, useUser } from '@clerk/expo'
import { AuthView } from '@clerk/expo/native-components'
import { tokenCache } from '@clerk/expo/token-cache'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import { useNetworkState } from 'expo-network'
import * as SplashScreen from 'expo-splash-screen'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { configuracionPublica } from '../services/configPublica'
import ContenidoNativo from './ContenidoNativo'
import { IngresoCodigo } from './IngresoCodigo'
import { solicitarNativo, tomarFotoExpo, vibrarNativo } from './serviciosNativos'

const clave = configuracionPublica.clerk
const anonimo = async () => null
const sinAccion = async () => {}
/** En Expo Go no existe <AuthView /> (necesita compilación nativa): se usa el ingreso con código. */
const enExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient

// La portada (logo de Rinde) se queda hasta que la vista web avisa que ya pintó la app.
void SplashScreen.preventAutoHideAsync().catch(() => {})
const ocultarPortada = async () => { await SplashScreen.hideAsync().catch(() => {}) }

/** Respaldo: si la vista web no avisa en 8 s, se quita la portada igual. */
function usePortadaConRespaldo() {
  useEffect(() => {
    const t = setTimeout(() => void ocultarPortada(), 8000)
    return () => clearTimeout(t)
  }, [])
}

/**
 * La vista web (DomWebView) NUNCA se desmonta: el cargador y el ingreso de Clerk van encima.
 * Si se desmontara con una llamada nativa en curso (p. ej. tomarFoto al volver de la cámara),
 * Expo no encuentra la vista para devolver el resultado: «Unable to find the 'DomWebView' view».
 */
function SesionNativa() {
  const { isLoaded, getToken, signOut } = useAuth()
  const { user } = useUser()
  const red = useNetworkState()
  const conectado = red.isConnected ?? true
  const [ingreso, setIngreso] = useState(true)

  const obtenerToken = useCallback(() => getToken(), [getToken])
  const ingresar = useCallback(async () => setIngreso(true), [])
  const salir = useCallback(async () => { await signOut(); setIngreso(true) }, [signOut])
  const usuario = useMemo(
    () => (user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? null, nombre: user.fullName } : null),
    [user],
  )
  const cargando = conectado && !isLoaded
  const pideIngreso = conectado && isLoaded && !user && ingreso

  return (
    <View style={styles.lleno}>
      <ContenidoNativo usaClerk online={conectado} usuario={usuario} obtenerToken={obtenerToken}
        ingresar={ingresar} salir={salir} solicitar={solicitarNativo} tomarFoto={tomarFotoExpo} vibrar={vibrarNativo} alListo={ocultarPortada} />
      {cargando && (
        <View style={[StyleSheet.absoluteFill, styles.capa]}>
          <ActivityIndicator accessibilityLabel="Cargando sesión" color="#13233f" />
        </View>
      )}
      {pideIngreso && (
        <View style={[StyleSheet.absoluteFill, styles.capa]}>
          {enExpoGo
            ? <IngresoCodigo onCerrar={() => setIngreso(false)} />
            : <AuthView isDismissible onDismiss={() => setIngreso(false)} />}
        </View>
      )}
    </View>
  )
}

function Contenido() {
  const red = useNetworkState()
  if (!clave) return <ContenidoNativo usaClerk={false} online={red.isConnected} usuario={null} obtenerToken={anonimo}
    ingresar={sinAccion} salir={sinAccion} solicitar={solicitarNativo} tomarFoto={tomarFotoExpo} vibrar={vibrarNativo} alListo={ocultarPortada} />
  return <ClerkProvider publishableKey={clave} tokenCache={tokenCache}><SesionNativa /></ClerkProvider>
}

export default function Entrada() {
  usePortadaConRespaldo()
  return <SafeAreaView style={styles.fondo}><Contenido /></SafeAreaView>
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#edf1ee' },
  lleno: { flex: 1 },
  capa: { backgroundColor: '#edf1ee', justifyContent: 'center' },
})
