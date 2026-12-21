// Entrada: config por defecto de Expo · Proceso: redirige el índice de idiomas
// de zod (no usado) a un stub solo con inglés, y Clerk en las pantallas web a sus huecos
// diferidos (src/features/sesion/clerkDiferido.tsx) · Salida: bundle inicial menor.
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const STUB = path.resolve(__dirname, 'scripts/metro/zodLocalesEn.js')
const ZOD_V4 = `${path.sep}zod${path.sep}v4${path.sep}`
const CLERK_DIFERIDO = path.resolve(__dirname, 'src/features/sesion/clerkDiferido.tsx')
const PANTALLAS = ['pages', 'components'].map((d) => path.resolve(__dirname, 'src', d) + path.sep)

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '../locales/index.js' && context.originModulePath.includes(ZOD_V4)) {
    return { type: 'sourceFile', filePath: STUB }
  }
  if (moduleName === '@clerk/react' && platform === 'web' && PANTALLAS.some((d) => context.originModulePath.startsWith(d))) {
    return { type: 'sourceFile', filePath: CLERK_DIFERIDO }
  }
  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
