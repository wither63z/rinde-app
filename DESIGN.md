---
name: Rinde
description: Escáner de compra inteligente. Etiqueta de percha de supermercado, no SaaS.
colors:
  tinta: "#13233f"      # texto, botón primario, barra inferior activa
  percha: "#ffd43b"     # amarillo de etiqueta de precio: insignias A/B, VS, foco de marca
  rinde: "#0a7a3d"      # ahorro / ganador (contraste AA sobre blanco y niebla)
  oferta: "#c21f2f"     # oferta engañosa / reduflación / error
  aviso: "#8a5a00"      # dato por revisar (texto sobre aviso-fondo)
  aviso-fondo: "#fff4d6" # fondo de avisos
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

La app y la landing comparten esta marca. Fuente de verdad de los tokens: `src/index.css` (`@theme`) y `landing/src/landing.css`. Si cambian aquí, se cambian allí. La landing añade `principal`, `cielo` y `portada` (ver «Color en la landing»).

## Principios
1. **Número primero.** El veredicto y el costo por unidad son lo más grande de la pantalla; siempre `precio` (tabular).
2. **Semáforo honesto.** Verde `rinde` solo para un ganador calculado por TypeScript. Rojo `oferta` solo para sospecha o alerta, y la sospecha siempre dice «Posible». Ámbar `aviso` para datos por revisar. Nunca solo color: cada estado lleva texto o icono.
3. **Una mano, en el pasillo.** Objetivos ≥ 44 px, acciones abajo (barra inferior), sin depender del hover.
4. **Sin ruido técnico.** El usuario ve «Listo» o «Sin conexión», no «Supabase: no».

## Componentes
- **Encabezado:** logo (cuadro `tinta` con «R» `percha`, regla y check `rinde` + «Rinde» en `titular`) y un punto de estado con texto corto: verde «Listo», ámbar «Sin conexión», gris «Solo manual» (sin IA). El detalle técnico va en Cuenta.
- **Barra inferior fija:** 5 destinos (Escáner, Manual, Radar, Rindi, Cuenta) con icono `lucide-react` + etiqueta, `aria-current="page"` en el activo (pastilla `tinta`). Respeta `safe-area-inset-bottom`.
- **Duelo A · VS · B:** dos visores `rounded-[20px]` con fondo `niebla`, insignia `percha` «A»/«B», icono de cámara en círculo y, con foto, la imagen a sangre y la insignia encima. Entre ambos, un círculo `VS` en `tinta`.
- **CTA primario:** `tinta`, texto blanco, alto 52 px, ancho completo; estado ocupado con texto («Leyendo etiquetas…»), nunca solo spinner.
- **Veredicto (`ResultadoComparacion`, igual en Escáner, Manual y Radar):** `resultado-rinde` con borde izquierdo de 6 px. Orden fijo: «Conviene A» en `veredicto-rinde` con icono → ahorro en una frase → tabla con los dos costos comparables (ganador primero, números a la derecha, tabulares) → condición del ahorro («vale si llevas 3 unidades») con icono de información. Empate: icono `=` y «Da igual cuál lleves». Sin veredicto (falta un producto, unidades distintas): fondo `aviso-fondo`, icono de alerta y qué hacer.
- **Avisos:** fondo `aviso-fondo`, texto `aviso`, acción secundaria a la derecha.
- **Casos offline:** carrusel horizontal con `scroll-snap`, tarjetas de 80 % de ancho con el veredicto y «Probar».

- **Iconografía:** cero emojis y cero símbolos Unicode como iconos (⚠, ⇄, →) en la interfaz. Iconos funcionales solo con `lucide-react` (ya instalado; trazo 2–2,25, `aria-hidden` si hay texto al lado). Ilustraciones solo con los componentes SVG de `src/components/illustrations/` (`CompareDuelIllustration`, `SmartSavingsIllustration`, `FakeOfferAlertIllustration`), que aceptan `size` y `className` y usan los tokens de marca. Lo comprueba `scripts/verificar-emojis.mjs` dentro de `npm run verificar`.

## Dirección visual v2 (dic. 2026)
Una etiqueta de percha que habla claro. Se conserva la identidad: tinta, amarillo percha, verde ahorro y Archivo.
- **Paleta:** sin colores nuevos. Verde `rinde` solo en el ganador y su cifra; el perdedor va en `tinta`, nunca en rojo. Amarillo `percha` solo para las letras A/B y la marca.
- **Tipografía:** tres niveles por pantalla como máximo: veredicto (`veredicto-rinde`, 30 px), cifra (`precio`, 24 px), cuerpo (16 px). Los números van tabulares y alineados a la derecha, con su referencia debajo («por 100 g»).
- **Unidad comparable:** g y ml se muestran por 100 (`costoComparable`); unidades y usos, por unidad. Es solo formato: el ganador y el % salen de `calculateRealCost`.
- **Espaciado:** 16 px dentro de tarjetas, 24 px entre bloques, filas de tabla de 12 px arriba y abajo. Una tarjeta por idea, no tarjetas dentro de tarjetas.
- **Estados:** listo (verde + check), empate (tinta + `=`), por revisar (ámbar + alerta), error de red (ámbar + qué hacer y salida a Manual). Siempre icono + texto.
- **Ilustraciones:** solo en estados vacíos y en la landing, nunca junto a un número que hay que leer. Productos de demostración ficticios (nada de marcas reales ni fotos de tiendas).

## Tema oscuro
Tokens en `[data-theme='dark']` (`src/index.css`): superficie `#162232`, niebla `#0b121c`, tinta `#f1f5f9`, gris `#cbd5e1`, borde `#6b7b91`, borde-control `#94a3b8`, aviso `#f6c453` sobre `#3a2a0a`. Texto ≥ 4,5:1 y bordes ≥ 3:1. `percha` no cambia: su contenido usa los tonos claros. Sobre `bg-tinta`, el acento es `acento-tinta`, no `percha`.

## Orientación
Solo vertical en teléfono: `app.json` y `expo-screen-orientation` en nativo, `orientation` del manifiesto en la web instalada y `AvisoGirar` (sin tapar la app) en el navegador.

## Color en la landing (dic. 2026)
Cuatro versiones (`landing/src/temas.css`): `cielo`, `blanco`, `turquesa` y `mandarina`. Cada navegador recibe una al azar y la conserva; `?tema=turquesa` muestra una concreta. No se mide cuál funciona mejor.

| Color | Qué transmite | Dónde |
| --- | --- | --- |
| fondo claro del tema | claridad y espacio | portada, Rindi y cierre |
| `principal`: azul #1d56e0 | confianza | acciones, pasos, Rindi y bloque del INEC |
| `principal`: turquesa #0b6e80 | calma, frescura | igual |
| `principal`: mandarina #c2410c | energía, comida | igual |
| `rinde` #0a7a3d | «adelante», ahorro | solo «Conviene» y el costo ganador |
| `percha` #ffd43b | atención: mira aquí | cartel del titular (azul en `cielo`), etiquetas de precio, letras A/B |
| `oferta` #c21f2f | alarma; en tiendas significa rebaja | solo ofertas engañosas, nunca botones |

Un tema nuevo pasa `tests/e2e/landing-temas.spec.ts` (contraste de cada texto). El amarillo a toda página con azul marino recuerda al Banco Pichincha.

Movimiento: cada bloque entra una vez al llegar a la vista (`useAparecer`); con movimiento reducido o sin JavaScript todo está visible desde el inicio.

## No hacer
Degradados morados, sombras grandes en todo, emojis como iconos, píldoras técnicas, texto gris claro sobre blanco, animaciones que no respeten `prefers-reduced-motion`.
