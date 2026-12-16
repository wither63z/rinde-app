// Entrada: config por defecto de Expo · Proceso: redirige el índice de idiomas
// de zod (no usado) a un stub solo con inglés · Salida: bundle inicial menor.
const path = require('node:path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const STUB = path.resolve(__dirname, 'scripts/metro/zodLocalesEn.js')
const ZOD_V4 = `${path.sep}zod${path.sep}v4${path.sep}`

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '../locales/index.js' && context.originModulePath.includes(ZOD_V4)) {
    return { type: 'sourceFile', filePath: STUB }
  }
  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
