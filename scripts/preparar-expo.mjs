import { readFileSync, writeFileSync } from 'node:fs'

const base = new URL('../node_modules/@fontsource-variable/archivo/', import.meta.url)
const original = readFileSync(new URL('wdth.css', base), 'utf8')
const css = original.replace(/url\(\.\/files\/([\w-]+\.woff2)\)/g, (_, name) => {
  const font = readFileSync(new URL('files/' + name, base))
  return 'url(data:font/woff2;base64,' + font.toString('base64') + ')'
})
const icono = readFileSync(new URL('../public/icons/icono-48.png', import.meta.url)).toString('base64')
const iconoNativo = `.icono-rinde-nativo{background:center/cover url(data:image/png;base64,${icono})}`
writeFileSync(new URL('../src/expo/archivo.generated.css', import.meta.url), `${css}\n${iconoNativo}\n`)

// Android: la vista web de Expo trae apagado el almacenamiento y localStorage llega como null.
// Sin esto no se recuerdan los términos, la lista ni las preferencias. Si Expo cambia el archivo, se detiene.
const vista = new URL('../node_modules/@expo/dom-webview/android/src/main/java/expo/modules/webview/DomWebView.kt', import.meta.url)
const kotlin = readFileSync(vista, 'utf8')
if (!kotlin.includes('settings.domStorageEnabled = true')) {
  const ancla = 'settings.javaScriptEnabled = true'
  if (!kotlin.includes(ancla)) throw new Error('DomWebView.kt cambió: revisar cómo activar domStorageEnabled en Android.')
  writeFileSync(vista, kotlin.replace(ancla, `${ancla}\n      settings.domStorageEnabled = true`))
}
