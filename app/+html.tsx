import type { ReactNode } from 'react'
import { useServerDocumentContext } from 'expo-router/html'

export default function Html({ children }: { children: ReactNode }) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext()
  return (
    <html {...htmlAttributes} lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-title" content="Rinde" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#13233f" />
        <meta name="description" content="Compara productos y descubre cuál cuesta menos por gramo, mililitro o lavada." />
        <link rel="apple-touch-icon" href="/icons/icono-180.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <title>Rinde · Compara el costo real</title>
        <style>{'html,body,#root{width:100%;min-height:100%}body{margin:0;overflow:auto}'}</style>
        {headNodes}
      </head>
      <body {...bodyAttributes}>{children}{bodyNodes}</body>
    </html>
  )
}
