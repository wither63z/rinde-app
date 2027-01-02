# Checklist antes de publicar Rinde v2

Revisión del 24/12/2026 sobre `main` (`e0f66c5`). **Solo identifica; no cambia términos, proveedores ni servicios, y no publica nada.** Sigue a [terminos-revision.md](terminos-revision.md) y [publicar.md](publicar.md), y no los reemplaza.

Marcas: **Bloqueo** impide publicar · **Pendiente** falta hacerlo o probarlo · **Cumple** se ve en el código o en una prueba ya hecha.

## 1. Los cuatro bloqueos

| Bloqueo | Qué se ve hoy | Qué falta | Decide |
| --- | --- | --- | --- |
| **Términos** | La primera pantalla dice «Borrador para revisión» (`src/features/legal/Terminos.tsx`). La aceptación vive solo en `rinde:terminos` del navegador y no acredita quién aceptó ni cuándo | Texto final revisado; decidir si basta la aceptación local. Comprobar si la web o la APK ya publicadas muestran este borrador | William, con asesoría legal |
| **Contacto** | El aviso dice que faltan la identidad y el contacto del responsable y el canal para ejercer derechos. No hay contacto de soporte en la app. Las reseñas de otras apps repiten «no hay a quién escribir» ([apps-similares-resenas.md](apps-similares-resenas.md)) | Nombre del responsable, un correo o formulario de contacto y cómo se piden acceso, corrección y borrado. También el contacto del consentimiento del [piloto](piloto-10min.md) | William |
| **Menores** | Las condiciones de Google para Gemini excluyen apps dirigidas a menores de 18 o a las que probablemente accedan. Rinde no pregunta la edad y el registro con Clerk está abierto. Una casilla de edad no resuelve la restricción ([terminos-revision.md](terminos-revision.md)) | Definir el público previsto. Opción sin riesgo para v2: publicar sin lectura con IA ni Rindi con IA (la app ya muestra «Esta versión no lee fotos»). No añadir una casilla de edad como solución | William |
| **Proveedor** | Fotos y preguntas a Rindi van a Gemini por el Worker. El aviso dice que «según el servicio utilizado» Google puede usar el contenido y revisarlo con personas, pero no dice qué servicio se usa | Confirmar qué modalidad de Gemini tiene la clave actual y escribirlo. Sin cambiar de proveedor ni pagar en v2 | William |

## 2. Privacidad

| Punto | Estado | Detalle |
| --- | --- | --- |
| Sin telemetría ni analítica | Cumple | No hay herramientas de analítica en `src/`, `worker/` ni `landing/` |
| Comparar a mano sin cuenta ni red | Cumple | Escáner: «Sin foto, sin cuenta y sin internet» |
| El aviso cubre las fotos a Gemini | Cumple en parte | Falta decir la modalidad (bloqueo «Proveedor») |
| El aviso cubre las preguntas a Rindi | **Pendiente** | `worker/src/guiaHandler.ts` envía el texto a Gemini; el aviso solo habla de fotos. Rindi dice «usa tu límite de IA», no adónde va |
| Fotos guardadas en la nube | Cumple en parte | El reporte del Radar puede subir una foto a Supabase Storage (`label-photos/<cuenta>/`). El aviso y el formulario lo explican desde el PR #79. Falta cuánto se conserva y cómo pedir que se borre |
| Lista de destinatarios y transferencias | Pendiente | Clerk, Supabase, Cloudflare, Google (Gemini), Open Food Facts. Faltan países, conservación y borrado de cada uno |
| Borrar la cuenta y lo guardado en línea | Pendiente | Cuenta borra datos del teléfono, no la cuenta ni lo de Supabase. Falta cómo se pide |
| Datos de otras personas en el Radar | Cumple en el diseño | Los términos piden no publicar datos de terceros; un inspector revisa antes de publicar |

## 3. Términos

- **Pendiente:** cambio de versión documentado en [terminos-revision.md](terminos-revision.md); usarlo cuando el texto final esté listo.
- **Pendiente:** revisar el texto final en un teléfono (casilla, «Continuar» y lectura con texto grande).
- **Propuesta de texto:** decir debajo de «Continuar» que hay que marcar la casilla ([textos-comprension.md](textos-comprension.md)). No cambia los términos.

## 4. Autoría de imágenes y licencias

| Elemento | Origen | Estado |
| --- | --- | --- |
| Logo e íconos (`public/icons/`) | Diseño del equipo (README: María Armijos, identidad visual) | Cumple. `brand/README.md` está desactualizado: dice que el logo falta |
| `public/landing/galletas-percha.webp` | Render propio con Blender, marca inventada «Lumbre» (`scripts/blender/galletas.py`) | Cumple |
| `public/landing/resultado-3x2.png` | Captura de la propia app | Cumple |
| `tests/fotos/*.jpg` | Open Prices, CC BY-SA 4.0, con atribución en `tests/fotos/README.md` | Cumple. Solo se usan en pruebas; no se publican en la app |
| Fuente Archivo y librería de iconos Lucide | Paquetes npm con licencia abierta | **Pendiente:** no hay archivo de licencias ni créditos en el repositorio ni en la app |
| Licencia del propio código | No hay `LICENSE` | Pendiente: decidir si el repositorio público necesita una |

## 5. Accesibilidad

- **Cumple (código y navegador):** botones de 44 px, contraste AA en modo oscuro (PR #40), texto grande, 320 px sin desbordes (Dot, 23/12), iconos siempre con texto.
- **Pendiente en teléfono:** TalkBack y VoiceOver (filas A6 e I6 del PR #68), texto del sistema al máximo (A7), y si el resultado se anuncia dos veces por las dos zonas `aria-live`.
- **Pendiente con personas:** el [piloto](piloto-10min.md) observa letra pequeña, botones tocados por error y la promoción plegada.

## 6. Seguridad

| Punto | Estado | Detalle |
| --- | --- | --- |
| Claves fuera del cliente | Cumple | La clave de Gemini vive en el Worker; no aparece en `dist/` ni en la APK ([guia-revision.md](guia-revision.md)) |
| Permisos de la base (RLS) | Cumple en local; parcial en real | 22 comprobaciones en PostgreSQL local. Sin probar contra la base real: borrar comparación, retirar reporte, Storage y el hook de correos |
| Firma de la APK | **Bloqueo** | Las APK de v2 están firmadas con la clave pública de depuración de Expo: cualquiera puede firmar una actualización que Android acepte (PR #68). La clave propia del PR #67 obliga a desinstalar, y eso borra los datos. Decidir antes de publicar |
| Cupo de IA y sesión | Cumple | 30 lecturas por hora y sesión de Clerk obligatoria para la IA |
| Dependencias | Pendiente | No se ejecutó `npm audit` en esta sesión |

## 7. Recuperación de datos

| Punto | Estado | Detalle |
| --- | --- | --- |
| Lo pendiente sin red no se pierde ni se mezcla entre cuentas | Cumple en navegador | PR #55 y #65. Falta teléfono (A8, A9) |
| Borrar datos se detiene si hay algo pendiente | Cumple | `src/components/cuenta/TarjetaDatos.tsx` |
| Exportar el historial | Cumple | CSV y JSON en Cuenta; CSV en el historial. Falta probar la descarga en el teléfono |
| Actualizar la APK sin perder datos | Pendiente | Misma firma: se conserva. Firma nueva: hay que desinstalar y se pierde (ver Seguridad) |
| «Reemplazar mi lista» | **Pendiente** | Reemplaza la lista sin confirmar ni deshacer (perfil S21 de la [ronda simulada](perfiles-simulados-30.md)) |
| Lo de invitado tras iniciar sesión | Pendiente | Se queda en el teléfono y no se ve con sesión (perfil S27) |
| Lectura del historial con el servidor caído (HTTP 503) | Pendiente | No muestra la copia del teléfono (issue #43, Dot) |
| Copias de seguridad de Supabase | Pendiente | No se revisó el plan ni la frecuencia en el panel |

## Decisiones solo de William

1. Público previsto y si v2 sale con o sin IA (bloqueo «Menores»).
2. Responsable, contacto y canal de derechos (bloqueo «Contacto»).
3. Modalidad de Gemini que se declara (bloqueo «Proveedor»).
4. Texto final de términos y aviso, y si basta la aceptación local (bloqueo «Términos»).
5. Firma de la APK: seguir con la de depuración o cambiar y asumir la desinstalación.
6. Si el PR #67 (fotos en la nube) entra en v2.
