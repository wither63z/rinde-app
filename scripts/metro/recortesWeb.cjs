// Entrada: módulo pedido y archivo que lo pide · Proceso: busca si es una pieza que la web de Rinde no usa
// Salida: archivo que la sustituye, o null. Solo para la web publicada: desarrollo y celular usan los originales.
// Los pesos y cómo medirlos están en docs/migracion-expo.md.
const path = require('node:path')

const SIN_USO = path.resolve(__dirname, 'sinUso.js')
const SIN_JSON_SCHEMA = path.resolve(__dirname, 'zodSinJsonSchema.js')
const SOLO_STACK_ROUTER = path.resolve(__dirname, 'soloStackRouter.js')
const ALTURA_BARRA = path.resolve(__dirname, '../../node_modules/expo-router/build/react-navigation/bottom-tabs/utils/BottomTabBarHeightContext.js')

/** Carpeta o archivo que importa → { lo que pide: con qué se sustituye }. */
const RECORTES = [
  // JSON Schema y compilación de esquemas: los usa el servidor (server/scanContract.ts), no la app.
  ['zod/v4/core/', {
    './compile.js': SIN_USO, './to-json-schema.js': SIN_JSON_SCHEMA, './json-schema-processors.js': SIN_USO, './json-schema-generator.js': SIN_USO,
  }],
  ['zod/v4/classic/', {
    './from-json-schema.js': SIN_USO, '../core/json-schema-processors.js': SIN_USO, '../core/to-json-schema.js': SIN_JSON_SCHEMA,
  }],
  // Pestañas y pilas de expo-router: Rinde solo usa Slot, Redirect y useRouter.
  ['expo-router/build/exports.js', {
    './layouts/Tabs': SIN_USO, './layouts/experimental-stack': SIN_USO, './layouts/createBaseTabProps': SIN_USO,
    './layouts/createNativeStackProps': SIN_USO, './layouts/stack-utils/createBaseStackProps': SIN_USO,
    './react-navigation/native-stack': SIN_USO, './react-navigation/native-stack/views/headerAppearance': SIN_USO,
  }],
  ['expo-router/build/index.js', { './stack': SIN_USO }],
  ['expo-router/build/views/Navigator.js', { '../layouts/StackClient': SOLO_STACK_ROUTER }],
  ['expo-router/build/views/ErrorBoundary.js', { '../react-navigation/bottom-tabs': ALTURA_BARRA }],
  ['expo-router/build/views/Toast.js', { '../react-navigation/bottom-tabs': ALTURA_BARRA }],
  // Listas de React Native: las pantallas de Rinde son HTML.
  ['react-native-web/dist/index.js', {
    './exports/FlatList': SIN_USO, './exports/SectionList': SIN_USO, './exports/VirtualizedList': SIN_USO,
  }],
  ['react-native-web/dist/vendor/react-native/Animated/Animated.js', {
    './components/AnimatedFlatList': SIN_USO, './components/AnimatedSectionList': SIN_USO,
  }],
]

module.exports = function recorteWeb(modulo, origen) {
  const desde = origen.replaceAll('\\', '/')
  for (const [quien, piezas] of RECORTES) {
    const carpeta = `/node_modules/${quien}`
    if ((quien.endsWith('/') ? desde.includes(carpeta) : desde.endsWith(carpeta)) && Object.hasOwn(piezas, modulo)) return piezas[modulo]
  }
  return null
}
