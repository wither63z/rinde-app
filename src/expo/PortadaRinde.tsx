import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Animated, Image, StyleSheet } from 'react-native'

// Mientras carga, la portada nativa (app.json) y esta portada muestran el mismo logo sobre el mismo fondo.
void SplashScreen.preventAutoHideAsync().catch(() => {})

let oculta = false
let oyente: (() => void) | null = null

/** Entrada: aviso de la vista web (o el respaldo de 8 s) · Proceso: quita la portada nativa y desvanece esta · Salida: la app visible. */
export async function ocultarPortada(): Promise<void> {
  await SplashScreen.hideAsync().catch(() => {})
  oculta = true
  oyente?.()
}

/**
 * Pantalla de carga con el logo de Rinde, encima de todo hasta que la app pintó.
 * Necesaria también en Expo Go, que no muestra la portada nativa de app.json.
 */
export function PortadaRinde() {
  const [visible, setVisible] = useState(!oculta)
  const opacidad = useRef(new Animated.Value(1)).current

  useEffect(() => {
    oyente = () => Animated.timing(opacidad, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => setVisible(false))
    if (oculta) oyente()
    const respaldo = setTimeout(() => void ocultarPortada(), 8000)
    return () => { oyente = null; clearTimeout(respaldo) }
  }, [opacidad])

  if (!visible) return null
  return (
    <Animated.View style={[StyleSheet.absoluteFill, estilos.portada, { opacity: opacidad }]}
      accessible accessibilityLabel="Rinde, cargando">
      <Image source={require('../../public/icons/marca-1024.png')} style={estilos.logo} resizeMode="contain" />
      <ActivityIndicator color="#ffffff" style={estilos.indicador} />
    </Animated.View>
  )
}

const estilos = StyleSheet.create({
  portada: { backgroundColor: '#13233f', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 200, height: 200 },
  // Fuera del flujo: así el logo queda en el centro exacto y no salta al salir de la portada nativa.
  indicador: { position: 'absolute', top: '50%', marginTop: 124, alignSelf: 'center' },
})
