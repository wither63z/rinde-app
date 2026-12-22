# Fotos de percha para probar el escáner

Fotos de colaboradores de Open Prices / Open Food Facts, con anotaciones de detección del equipo de Open Food Facts. Copias sin modificar del [informe de detección](https://github.com/openfoodfacts/openfoodfacts-ai/blob/f0150f44c6c193f0a1502ec4d23d9025e97a0fc7/docs/reports/2026-01-price-tag-detection.md), [carpeta original](https://github.com/openfoodfacts/openfoodfacts-ai/tree/f0150f44c6c193f0a1502ec4d23d9025e97a0fc7/docs/reports/assets/2026-01-price-tag-detection). Se conservan los nombres y la licencia de las imágenes de [Open Prices](https://prices.openfoodfacts.org/about), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

| Archivo | Zona de interés | Precio visible | Cantidad | Qué comprobar |
| --- | --- | --- | --- | --- |
| 1_before.jpg | Izquierda, Acorn Squash y Delicata Squash | 1,49 cada cartel | 1 unidad por producto (EACH) | Dos carteles, empate si se elige ese par. Hay más variedades en la escena. |
| 2_before.jpg | Arriba, porcini mushrooms y mushroom medley | 5,99 y 4,99 | 14 g cada uno (0,5 oz) | Reflejos y cajas repetidas. Medley cuesta 1 menos por paquete. Ignorar las cifras de confianza azules. |
| 3_before.jpg | Abajo, Nestlé Nesquik | Ausente | 375 g | Etiqueta parcial. No asignar el precio de Weetos ni mostrar ahorro para Nesquik. |

Estas son referencias visuales. En escenas con varios productos hay que confirmar qué par se leyó antes de evaluar el cálculo. Para un control con exactamente dos cajas se puede usar también el render local `public/landing/galletas-percha.webp` (Lumbre, 200 g a 1,20 con 3×2 y 500 g a 2,70). Es un ejemplo sintético.

En /app/ elegir Galería, seleccionar el archivo y pulsar Comparar. Las pruebas de Playwright que interceptan la petición comprueban la interfaz. Para verificar extracción se necesita un backend de prueba con proveedor habilitado, sin interceptación y con almacenamiento nuevo para evitar la caché.

## Comprobación sobre la base 6594f0a

- Se abrió la exportación Expo en /app/ con Chromium 156 sobre Linux. Perfiles de escritorio, Pixel 7 y iPhone 13. Ambos perfiles móviles usan Chromium. No se probó Safari, una APK ni una cámara física.
- Se conectó la ruta local /api/gemini/scan al manejador de server/gemini.ts, con la configuración de desarrollo leída por Vite y sin interceptar respuestas. Se usó almacenamiento nuevo por perfil. Las tres fotos por perfil llegaron al servidor (9 respuestas HTTP 503). No había GEMINI_API_KEY local. No hubo inferencia ni consumo de cuota. En los nueve casos el duelo mostró el error sin ahorro.
- En una ejecución separada con respuestas simuladas, la foto 2 permitió agregar Mushroom medley a la lista a 4,99 y conservarlo al recargar. La foto 3 se conservó al reconectar y se pidió corregir el precio. El caso de caché reutilizó la misma foto ficticia con una sola petición para dos comparaciones.
