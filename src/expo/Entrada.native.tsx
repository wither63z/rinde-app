import { ClerkProvider, useAuth, useUser } from '@clerk/expo'
import { AuthView } from '@clerk/expo/native-components'
import { tokenCache } from '@clerk/expo/token-cache'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import { useNetworkState } from 'expo-network'
import * as ScreenOrientation from 'expo-screen-orientation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMontajeEstable } from './useMontajeEstable'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { configuracionPublica } from '../services/configPublica'
import ContenidoNativo from './ContenidoNativo'
import { IngresoCodigo } from './IngresoCodigo'
import { PortadaRinde, ocultarPortada } from './PortadaRinde'
import { solicitarNativo, tomarFotoExpo, vibrarNativo } from './serviciosNativos'

const clave = configuracionPublica.clerk
const anonimo = async () => null
const sinAccion = async () => {}
/** En Expo Go no existe <AuthView /> (necesita compilación nativa): se usa el ingreso con código. */
const enExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient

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
  const [aceptado, setAceptado] = useState(false)
  const alAceptar = useCallback(async () => setAceptado(true), [])
  const [ingreso, setIngreso] = useState(true)

  const obtenerToken = useCallback(() => getToken(), [getToken])
  const ingresar = useCallback(async () => setIngreso(true), [])
  const salir = useCallback(async () => { await signOut(); setIngreso(true) }, [signOut])
  const usuario = useMemo(
    () => (user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? null, nombre: user.fullName } : null),
    [user],
  )
  const cargando = conectado && !isLoaded
  const pideIngreso = aceptado && conectado && isLoaded && !user && ingreso
  // Montar la vista web cuando red y sesión ya se conocen: si cambian sus props antes de que iOS
  // registre la vista, Expo falla con «Unable to find the 'DomWebView' view». La portada cubre la espera.
  const montar = useMontajeEstable(red.isConnected !== undefined && (!conectado || isLoaded))

  return (
    <View style={styles.lleno}>
      {montar && <ContenidoNativo alAceptar={alAceptar} usaClerk online={conectado} usuario={usuario} obtenerToken={obtenerToken}
        ingresar={ingresar} salir={salir} solicitar={solicitarNativo} tomarFoto={tomarFotoExpo} vibrar={vibrarNativo} alListo={ocultarPortada} />}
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
  const montar = useMontajeEstable(red.isConnected !== undefined)
  if (!clave) return !montar ? null : <ContenidoNativo usaClerk={false} online={red.isConnected} usuario={null} obtenerToken={anonimo}
    ingresar={sinAccion} salir={sinAccion} solicitar={solicitarNativo} tomarFoto={tomarFotoExpo} vibrar={vibrarNativo} alListo={ocultarPortada} />
  return <ClerkProvider publishableKey={clave} tokenCache={tokenCache}><SesionNativa /></ClerkProvider>
}

export default function Entrada() {
  useEffect(() => {
    // Refuerza el ajuste nativo; no bloquees la app si el sistema no admite el giro fijo.
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined)
  }, [])
  return (
    <View style={styles.lleno}>
      <SafeAreaView style={styles.fondo}><Contenido /></SafeAreaView>
      <PortadaRinde />
    </View>
  )
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#edf1ee' },
  lleno: { flex: 1 },
  capa: { backgroundColor: '#edf1ee', justifyContent: 'center' },
})
