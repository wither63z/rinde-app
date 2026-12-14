---
name: Rinde
description: Escáner de compra inteligente. Etiqueta de percha de supermercado, no SaaS.
colors:
  tinta: "#13233f"      # texto, botón primario, barra inferior activa
  percha: "#ffd43b"     # amarillo de etiqueta de precio: insignias A/B, VS, foco de marca
  rinde: "#0a7a3d"      # ahorro / ganador (contraste AA sobre blanco y niebla)
  oferta: "#c21f2f"     # oferta engañosa / reduflación / error
  aviso: "#8a5a00"      # dato por revisar (texto sobre #fff4d6)
  niebla: "#edf1ee"     # fondo de la app
  superficie: "#ffffff" # tarjetas
  borde: "#d8dfda"      # divisores y tarjetas (decorativo)
  borde-control: "#76828f" # borde de campos: >= 3:1 sobre blanco y niebla
  gris: "#4a5568"       # texto secundario (≥ 4.5:1 sobre blanco y niebla)
typography:
  familia: "Archivo Variable (local, offline), system-ui"
  titular: { stretch: 75%, weight: 800 }
  precio: { stretch: 62%, weight: 900, numeric: tabular-nums }   # precios, %, gramos
  cuerpo: { size: 16px, line-height: 1.5 }
rounded: { control: 12px, tarjeta: 16px, visor: 20px, pastilla: 9999px }
spacing: { base: 4px, pantalla: 16px, entre-bloques: 24px }
elevation:
  tarjeta: "0 1px 2px rgb(19 35 63 / .06), 0 0 0 1px #d8dfda"
  flotante: "0 8px 24px rgb(19 35 63 / .14)"
motion: { rápida: 150ms, normal: 220ms, curva: "cubic-bezier(.2,.8,.2,1)", reduce: "sin animación" }
---

# Rinde — sistema visual

La app y la landing comparten esta marca. Fuente de verdad de los tokens: `src/index.css` (`@theme`) y `landing/src/landing.css`. Si cambian aquí, se cambian allí.

## Principios
1. **Número primero.** El veredicto y el costo por unidad son lo más grande de la pantalla; siempre `precio` (tabular).
2. **Semáforo honesto.** Verde `rinde` solo para un ganador calculado por TypeScript. Rojo `oferta` solo para sospecha o alerta, y la sospecha siempre dice «Posible». Ámbar `aviso` para datos por revisar. Nunca solo color: cada estado lleva texto o icono.
3. **Una mano, en el pasillo.** Objetivos ≥ 44 px, acciones abajo (barra inferior), sin depender del hover.
4. **Sin ruido técnico.** El usuario ve «Listo» o «Sin conexión», no «Supabase: no».

## Componentes
- **Encabezado:** logo (cuadro `tinta` con «R» `percha`, regla y check `rinde` + «Rinde» en `titular`) y un punto de estado con texto corto: verde «Listo», ámbar «Sin conexión», gris «Solo manual» (sin IA). El detalle técnico va en Cuenta.
- **Barra inferior fija:** 4 destinos (Escáner, Manual, Radar, Cuenta) con icono `lucide-react` + etiqueta, `aria-current="page"` en el activo (pastilla `tinta`). Respeta `safe-area-inset-bottom`.
- **Duelo A · VS · B:** dos visores `rounded-[20px]` con fondo `niebla`, insignia `percha` «A»/«B», icono de cámara en círculo y, con foto, la imagen a sangre y la insignia encima. Entre ambos, un círculo `VS` en `tinta`.
- **CTA primario:** `tinta`, texto blanco, alto 52 px, ancho completo; estado ocupado con texto («Leyendo etiquetas…»), nunca solo spinner.
- **Veredicto:** tarjeta con borde izquierdo de 6 px del color semántico y el texto del veredicto en `precio`.
- **Avisos:** fondo `#fff4d6`, texto `aviso`, acción secundaria a la derecha.
- **Casos offline:** carrusel horizontal con `scroll-snap`, tarjetas de 80 % de ancho con el veredicto y «Probar».

- **Iconografía:** cero emojis y cero símbolos Unicode como iconos (⚠, ⇄, →) en la interfaz. Iconos funcionales solo con `lucide-react` (ya instalado; trazo 2–2,25, `aria-hidden` si hay texto al lado). Ilustraciones solo con los componentes SVG de `src/components/illustrations/` (`CompareDuelIllustration`, `SmartSavingsIllustration`, `FakeOfferAlertIllustration`), que aceptan `size` y `className` y usan los tokens de marca. Lo comprueba `scripts/verificar-emojis.mjs` dentro de `npm run verificar`.

## No hacer
Degradados morados, sombras grandes en todo, emojis como iconos, píldoras técnicas, texto gris claro sobre blanco, animaciones que no respeten `prefers-reduced-motion`.
