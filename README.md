# Rinde · Escáner de compra inteligente

Rinde compara el costo real de dos productos por gramo, mililitro, unidad o uso. Gemini lee las etiquetas, Zod valida la lectura y TypeScript calcula el ahorro. También puedes introducir los datos a mano y probar la app con ejemplos ficticios.

## Empezar en local

Usa Node.js 24 y ejecuta:

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite. La comparación manual, el historial y el Radar de demostración funcionan sin credenciales. Para probar la lectura de fotos, copia [`.env.example`](.env.example) como `.env.local`, coloca tu clave en `GEMINI_API_KEY` y reinicia Vite. El servidor local usa Gemini sin enviar la clave al navegador.

## Dónde buscar

| Quiero revisar… | Empieza aquí |
| --- | --- |
| Navegación, escáner y casos offline | [App.tsx](src/App.tsx), [escáner](src/features/scanner/) y [navegación](src/features/shell/) |
| Pantallas de Manual, Radar y Cuenta | [Páginas](src/pages/) y [componentes](src/components/) |
| Cálculo de ahorro y ranking | [calculateRealCost.ts](src/lib/calculateRealCost.ts) y [radar.ts](src/lib/radar.ts) |
| Datos y validaciones | [Contratos Zod](src/schemas/rinde.schemas.ts) y [contrato del repositorio](src/types/repositorio.ts) |
| Gemini local y de producción | [Adaptador de la app](src/services/geminiRinde.ts), [servidor local](server/gemini.ts) y [Worker](worker/README.md) |
| Historial, alertas y permisos | [Selección del repositorio](src/services/repositorio.ts), [migraciones](supabase/migrations/) y [arquitectura](docs/arquitectura.md) |
| Estilo y colores | [Sistema visual](DESIGN.md) y [tokens CSS](src/index.css) |
| Pruebas y demostración | [Playwright](tests/e2e/), [casos de lectura](docs/pruebas-lectura.md) y [guion de 90 segundos](docs/demo-90s.md) |
| Landing y APK | [Landing](https://github.com/wither63z/rinde-app/tree/main/landing), [Android](https://github.com/wither63z/rinde-app/tree/main/android) y [descargas en Releases](https://github.com/wither63z/rinde-app/releases/latest) |

## Verificar cambios

| Comando | Qué comprueba |
| --- | --- |
| `npm run check` | TypeScript, límite de líneas, pruebas de Vitest y build de producción |
| `npm run lint` | Reglas de oxlint |
| `npm run test:e2e` | Flujo de compra y Radar, y distribución de las cuatro pantallas en cinco tamaños de viewport |
| `npm run worker:check` | Empaquetado del Worker en simulación |
| `npm run verificar` | Máximo de 150 líneas por archivo de código, configuración o documentación. Omite los artefactos generados enumerados en [el script](scripts/verificar-lineas.mjs). |

Antes de ejecutar Playwright por primera vez:

```bash
npx playwright install chromium
npm run test:e2e
```

Playwright levanta su propio servidor local y simula Gemini. Para usar Chrome instalado, configura `RINDE_E2E_BROWSER=chrome`.

## Android

Desde `main`, con JDK 21 y el SDK indicado en `android/variables.gradle`.

```bash
npm ci
npm run cap:sync
cd android
./gradlew assembleDebug
```

En Windows, usa `.\gradlew.bat assembleDebug`. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. La lectura con IA en un APK requiere un Worker configurado. La comparación manual y los ejemplos funcionan con datos locales.

El reparto y las reglas de trabajo están en [CLAUDE.md](CLAUDE.md). La [bitácora compartida](https://docs.google.com/document/d/1THIPPy8qZaET4epG57KtzStXv77uJEEBbbik8lZl8G8/edit) registra el avance de cada rama.
