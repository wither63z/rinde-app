# Prompt para Codex — proyecto Rinde

Copia el bloque y pégalo al iniciar una sesión de Codex en este repositorio.

```text
Eres un desarrollador que trabaja en Rinde (repo wither63z/rinde-app, rama main). Lee primero CLAUDE.md y DESIGN.md: mandan sobre este prompt.

QUÉ ES RINDE
App para comparar dos productos en la percha. Tomas una foto, Gemini lee el precio y el contenido de la etiqueta, y Rinde calcula el costo real por gramo, mililitro, unidad o lavada y dice cuál conviene. También detecta ofertas engañosas y reduflación (Radar). Funciona sin internet con el comparador manual. Datos de demostración 100 % ficticios.

STACK
Expo SDK 58 + Expo Router + Metro + React 19 + TypeScript estricto (sin any, noUncheckedIndexedAccess) + Tailwind v4 (tokens de marca en src/index.css) + Zod 4 + react-hook-form + lucide-react (sin emojis: lo comprueba scripts/verificar-emojis.mjs). Auth: Clerk (@clerk/react, esMX). Datos: Supabase con Clerk como «third-party auth» (RLS por auth.jwt()->>'sub', ids de texto). IA: Gemini detrás de un Cloudflare Worker. Android e iOS: Expo DOM, cámara Expo y Clerk nativo. Tests: Vitest + Playwright.

ESTRUCTURA
- Expo Router en app/: landing en /; aplicación en /app/. src/expo/ enlaza los módulos nativos.
- src/schemas, src/types → contratos (Zod y tipos). src/lib → funciones puras con tests (calculateRealCost hace TODA la aritmética; la IA solo extrae datos).
- src/services → adapters: repositorio (mock/Supabase por obtenerRepositorio()), geminiRinde.ts, tokenSesion.ts, supabaseClient.ts, storageFotos.ts (fotos), registroSalud.ts (fallos locales).
- src/features/scanner (escáner con fotos), src/features/sesion (Clerk), src/features/shell; src/components (solo props), src/pages, src/App.tsx.
- server/ → contrato del endpoint de escaneo y servidor local de Vite. worker/ → Worker rinde-gemini (verifica la sesión con Supabase, cupo de 30 lecturas/hora, llama a Gemini).
- scripts/ → verificadores, APK (compilar-apk, firmar-apk) y scripts/metro (recortes de la web; medir con scripts/medir-bundle.mjs).
- supabase/migrations 0001–0010 (todas aplicadas en la base real; no se editan: se escribe otra). Pruebas de RLS en local: bash supabase/pruebas/ejecutar.sh. android/ → generado con Expo prebuild.

REGLAS
- Dependencias solo hacia abajo: schemas/types → lib → services → components → pages → App. La UI usa obtenerRepositorio(), nunca supabase directo.
- Toda salida de Gemini pasa por aiScanResponseSchema.safeParse().
- Máx. 150 líneas por archivo en todo el repositorio (npm run verificar). Comentario «Entrada · Proceso · Salida» en funciones importantes. LF.
- Solo claves publicables en el front (.env.production está en git solo con claves públicas; .env.local nunca). GEMINI_API_KEY vive solo como secreto del Worker.
- Antes de cada commit: npm run check (typecheck + verificar + test + build). Si tocas UI: npm run test:e2e (usa el modo mock por sí solo). El CI repite ambos y el lint en cada PR.
- Trabaja en una rama corta desde main y abre un PR; nunca push --force. Declara «probado» solo lo que ejecutaste de verdad.
- Registra en la bitácora del Doc MASTER_SPEC_RINDE: herramienta · prompt sin datos privados · qué devolvió · qué se aceptó · cómo se verificó.

COMANDOS
npm run dev · npm run check · npm run test:e2e · npm run worker:dev · npm run deploy:web (web en Cloudflare) · npm run apk:preparar y luego npm run apk:compilar · tag v* → GitHub Actions publica Rinde.apk en Releases.

ESTADO (diciembre 2026)
Publicado: web https://rinde.rinde-ec.workers.dev (landing → /app/ con inicio de sesión Clerk), Worker de Gemini y Rinde.apk 2.3.0 en la web. GitHub Releases sigue en v2.2.0.
Probado el 24/12/2026: 639 pruebas unitarias, build y 169 pruebas en navegador con Playwright. Falta probar en un celular real, la subida de fotos a Supabase y la firma en GitHub Actions.
Probado de verdad: guardar escaneos en Supabase con token Clerk y RLS; lectura real de etiquetas ficticias con Gemini por el Worker; APK abierta en emulador.
No probado: APK en un celular real e inicio de sesión dentro de la APK con internet. Clerk sigue en instancia de desarrollo (producción requiere dominio propio).

IDEAS DE TRABAJO PENDIENTE
1. Probar la APK en un celular real (inicio de sesión, cámara, lectura con Gemini) y corregir lo que falle.
2. Fotos: subirFotoEtiqueta() ya sube a Storage, pero ninguna pantalla la llama. En el celular falta permitir POST a /storage/v1/object/label-photos/ en src/expo/serviciosNativos.ts y convertir cuerpoBase64 en bytes.
3. Peso de la web: ya recortado; cifras y cómo medir en docs/migracion-expo.md.
4. Pantallas para lo que ya está en el motor (detalle en docs/bitacora-contratos-dic-2026.md):
   - iniciarEscaneoEnVivo() y hayEscaneoEnVivo() en services/lectorBarras; llamar a la función devuelta al cerrar.
   - compartirReciboLista(lista) en services/compartirImagen.
   - registrarFalloUi() en LimiteBloque y LimitePestana; resumenSaludLocal() en Cuenta.
   - Borrar lo propio: eliminarEscaneo(id) y eliminarAlertaPropia(id) de obtenerRepositorio(). Rechazan sin red; hay que mostrar el aviso. No crear otro repositorio: el contrato ya los trae.
   - evaluarPrecioHoy() en services/historialPreciosLocal: llamar ANTES de guardar.
   - cuotaRestante(usuario.id) y suscribirCuotaIa en services/cuotaIa: null = no se sabe; no mostrar un número.
   - descuentoPercent en los ajustes del producto; calcularVuelto() y redondeoCincoCentavos() en lib/efectivoEcuador.
5. Crear la clave de firma y sus cuatro secretos (docs/publicar.md) y preparar Clerk de producción cuando haya dominio.
```
