import { useSignIn } from '@clerk/expo'
import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

const TINTA = '#13233f'
const GRIS = '#4a5568'
const OFERTA = '#c21f2f'
const BORDE_CONTROL = '#76828f'

const mensajeDe = (e: unknown) =>
  e && typeof e === 'object' && 'message' in e && typeof e.message === 'string' ? e.message : 'No se pudo continuar. Revisa el dato e intenta otra vez.'

/**
 * Ingreso con código por correo para Expo Go, donde <AuthView /> de Clerk no existe
 * (requiere una compilación nativa). Usa los hooks de Clerk en JavaScript.
 */
export function IngresoCodigo({ onCerrar }: { onCerrar: () => void }) {
  const { signIn, fetchStatus } = useSignIn()
  const [correo, setCorreo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [paso, setPaso] = useState<'correo' | 'codigo'>('correo')
  const [error, setError] = useState<string | null>(null)
  const ocupado = fetchStatus === 'fetching'

  async function enviarCodigo() {
    setError(null)
    const creado = await signIn.create({ identifier: correo.trim() })
    if (creado.error) return setError(mensajeDe(creado.error))
    const enviado = await signIn.emailCode.sendCode()
    if (enviado.error) return setError(mensajeDe(enviado.error))
    setPaso('codigo')
  }

  async function verificar() {
    setError(null)
    const r = await signIn.emailCode.verifyCode({ code: codigo.trim() })
    if (r.error) return setError(mensajeDe(r.error))
    if (signIn.status !== 'complete') return setError('Falta un paso de verificación que esta versión no admite.')
    const f = await signIn.finalize()
    if (f.error) setError(mensajeDe(f.error))
  }

  const esCorreo = paso === 'correo'
  return (
    <View style={estilos.caja}>
      <Text accessibilityRole="header" style={estilos.titulo}>Inicia sesión</Text>
      <Text style={estilos.texto}>
        {esCorreo ? 'Te enviaremos un código a tu correo.' : `Escribe el código que llegó a ${correo.trim()}.`}
      </Text>
      <Text style={estilos.etiqueta}>{esCorreo ? 'Correo' : 'Código'}</Text>
      <TextInput
        key={paso}
        style={estilos.campo}
        value={esCorreo ? correo : codigo}
        onChangeText={esCorreo ? setCorreo : setCodigo}
        accessibilityLabel={esCorreo ? 'Correo' : 'Código'}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={esCorreo ? 'email-address' : 'number-pad'}
        textContentType={esCorreo ? 'emailAddress' : 'oneTimeCode'}
        autoComplete={esCorreo ? 'email' : 'one-time-code'}
      />
      {error && <Text accessibilityRole="alert" style={estilos.error}>{error}</Text>}
      <Pressable
        accessibilityRole="button"
        disabled={ocupado || !(esCorreo ? correo.includes('@') : codigo.trim().length >= 6)}
        onPress={() => void (esCorreo ? enviarCodigo() : verificar())}
        style={({ pressed }) => [estilos.boton, pressed && { opacity: 0.85 }]}
      >
        {ocupado ? <ActivityIndicator color="#ffffff" /> : <Text style={estilos.botonTexto}>{esCorreo ? 'Enviar código' : 'Entrar'}</Text>}
      </Pressable>
      <Pressable accessibilityRole="button" onPress={esCorreo ? onCerrar : () => { setPaso('correo'); setCodigo('') }} style={estilos.secundario}>
        <Text style={estilos.secundarioTexto}>{esCorreo ? 'Seguir sin cuenta' : 'Cambiar correo'}</Text>
      </Pressable>
    </View>
  )
}

const estilos = StyleSheet.create({
  caja: { margin: 16, padding: 20, borderRadius: 16, backgroundColor: '#ffffff', gap: 8 },
  titulo: { fontSize: 26, fontWeight: '800', color: TINTA },
  texto: { fontSize: 16, color: GRIS, marginBottom: 8 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: TINTA },
  campo: { minHeight: 48, borderWidth: 1, borderColor: BORDE_CONTROL, borderRadius: 12, paddingHorizontal: 12, fontSize: 17, color: TINTA },
  error: { color: OFERTA, fontSize: 15, fontWeight: '500' },
  boton: { minHeight: 48, borderRadius: 12, backgroundColor: TINTA, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  botonTexto: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
  secundario: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  secundarioTexto: { color: TINTA, fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
})
