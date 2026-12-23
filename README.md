# Rinde – Escáner de compra inteligente

## ¿Qué es Rinde?

Rinde es una aplicación que ayuda a comparar productos antes de comprarlos. Muestra cuál conviene más según la cantidad que trae y su precio, para que las personas puedan ahorrar y tomar mejores decisiones.

## Problemática social

Muchas personas eligen un producto porque parece más barato o porque tiene una oferta, sin revisar cuánto cuesta realmente cada gramo, mililitro o unidad. Esto puede hacer que gasten más dinero del necesario.

Rinde busca resolver este problema facilitando la comparación de precios y ayudando a las familias a aprovechar mejor su presupuesto.

## Módulos y funcionalidades del proyecto

- **Escáner:** permite tomar una foto de la etiqueta de un producto para obtener sus datos y compararlos. Con el código de barras, Open Food Facts completa nombre y cantidad (nunca el precio).
- **Comparación manual:** permite escribir el precio y la cantidad de dos productos para saber cuál conviene más.
- **Cálculo de ahorro:** muestra el costo por cantidad y ayuda a identificar la opción más económica.
- **Radar:** alertas de la comunidad (agrupa reportes repetidos como «Confirmado por N personas») y un boletín de noticias con fuente que rota cada 2 h.
- **Historial:** permite consultar y filtrar comparaciones guardadas y volver a compararlas.
- **Lista y presupuesto:** lista local con presupuesto, marcar comprado y lo pagado, «Deshacer», «Sumar ganador» y texto para WhatsApp.
- **Unidades de Ecuador, IVA y promociones:** libras, onzas, docenas, 2x1, 3x2 y precio con o sin 15 % de IVA.
- **Trae menos que antes:** avisa si un producto bajó su contenido frente a una compra guardada.
- **Cuenta:** inicio de sesión con Clerk (en Expo Go, con código por correo) y estado del servicio.

La comparación manual y los ejemplos de demostración pueden utilizarse sin conexión a servicios externos. La lectura con inteligencia artificial y el almacenamiento en línea necesitan conexión e iniciar sesión.

**Listo en el motor, aún sin pantalla:** memoria de precios (mínimo, promedio y máximo por producto), descuento de afiliado, vuelto en efectivo, retirar un reporte propio pendiente y lecturas de IA que quedan en la hora.

## Documentación

Qué hace cada parte, dónde está y cómo cambiarla: **[docs/README.md](docs/README.md)**.

## Integrantes del equipo

- **William Ortiz :** coordinación e integración del proyecto, diseño de la estructura y desarrollo de funciones principales.
- **María Armijos:** identidad visual, diseño del ícono, apoyo en la configuración del proyecto, creación de la base de datos y el login.

## Estado actual: App v2 (última publicación: v2.2.0)

La v1.0.0 fue el primer avance con las pantallas principales. La **v2.0.0** une todo en un solo motor de cálculo, suma la lista con presupuesto, las unidades de Ecuador con IVA y promos, siluetas de carga con la forma de cada pantalla, contraste mínimo WCAG, el logo nuevo y la landing renovada.

## Requisitos técnicos de la v2

| Requisito | Dónde se cumple |
| --- | --- |
| React Hook Form | `ManualCompareForm` y `PriceAlertForm` con `useForm` y `zodResolver` |
| Zod | `src/schemas`; toda respuesta de la IA pasa por `aiScanResponseSchema.safeParse()` |
| API key de Google AI Studio | Gemini en un Worker de Cloudflare; la clave vive solo como secreto del servidor |
| GitHub / git y Pull Requests | Una rama corta por cambio, PR revisado con `npm run check` y borrado al integrar |
| Expo Router | Carpeta `app/` (`_layout`, `index`, `app`) |
| Expo SDK 58 | `expo ~58.1`, `expo-router ~58.0` |
| Vertical slicing | Cada función completa en su carpeta: `src/features/scanner`, `sesion`, `shell` |
| useState / useEffect | Estado de pantallas y formularios; efectos para sesión, red y carga del Radar |
| Releases | Etiquetas de `v1.0.0` a `v2.2.0`; las APK están en GitHub Releases |

Probado el 23/12/2026: 519 tests unitarios, build, 119 pruebas en navegador con Playwright y 22 comprobaciones de permisos en una base PostgreSQL local. Pendiente de probar en un celular real: Expo Go con IA y el APK. La versión 2.3.0 está en `main` y falta publicarla: ver [docs/publicar.md](docs/publicar.md).

## ¿Cómo ejecutar el proyecto?

Se necesita tener instalado Node.js. Desde la carpeta del proyecto, ejecutar:

```bash
npm ci
npm run dev
```

Después, abrir la dirección que aparece en la terminal. Para el celular con Expo Go: `npx expo start --clear` y escanear el QR.

## Repositorio

[GitHub – Rinde](https://github.com/wither63z/rinde-app)
