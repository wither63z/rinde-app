# Mapa del código

Qué hace cada archivo. Para cambiar algo, mira antes [como-cambiar.md](como-cambiar.md). `npm run verificar` avisa si un archivo de `src/` no aparece aquí.

## Entrada y unión

| Archivo | Qué hace |
| --- | --- |
| `App.tsx` | Une pestañas, barra, Rindi y avisos. Sin cálculos |
| `main.tsx` | Arranque para el servidor de desarrollo de Vite |
| `expo/Entrada.tsx`, `Entrada.native.tsx` | Arranque en la web y en el celular |
| `expo/ContenidoNativo.tsx` | La app dentro del celular: conecta sesión, red, cámara y vibración |
| `expo/serviciosNativos.ts` | Cámara, red y vibración del teléfono |
| `expo/IngresoCodigo.tsx` | Inicio de sesión con código por correo |
| `expo/PortadaRinde.tsx`, `useMontajeEstable.ts` | Pantalla de carga y montaje sin parpadeos |

## `pages/` · pantallas

| Archivo | Qué hace |
| --- | --- |
| `pestanas.ts` | Descarga cada pestaña cuando hace falta |
| `Encabezado.tsx` | Logo, punto de conexión y pendientes de subir |
| `ManualComparisonPage.tsx` | Comparar escribiendo los precios |
| `SavingsRadar.tsx` | Radar: resumen, historial, alertas y reportes |
| `RindiPage.tsx` | Ayudante: preguntas rápidas y consultas |
| `AccountPage.tsx` | Cuenta, preferencias, estado y datos |
| `useAccount.ts`, `usePreferencias.ts` | Rol de la cuenta y preferencias guardadas |

## `features/` · funciones completas

| Carpeta | Archivos | Qué hace |
| --- | --- | --- |
| `scanner` | `ScannerScreen`, `useDuelScan`, `duelSlots` | Pantalla del Escáner, lectura y a qué producto toca cada foto |
| | `SelectorFotos`, `PhotoSlot`, `focoFoto` | Elegir y tomar fotos |
| | `EstadoLectura`, `AvisosLectura`, `AvisoSinRed` | Espera, errores y datos por revisar |
| | `DuelResult`, `AccionesResultado`, `EvaluacionAjustada`, `BotonCompartir` | Resultado, guardar, ajustar IVA o promo y compartir |
| | `AvisoReduflacion`, `FrenteAHistorial` | Comparar con lo guardado antes |
| | `LectorCodigo`, `FotoCodigo`, `PrecioCodigo`, `useFichaOff` | Código de barras y Open Food Facts |
| | `ResumenInicio`, `BloqueLista`, `useDatosInicio` | Bloques de abajo: ahorro, alertas y lista |
| | `casosLectura` | Casos ficticios para pruebas |
| `radar` | `useQuitar` | Quitar una comparación con «Deshacer» |
| `offline` | `useOnline`, `useDuenoSesion`, `useColaSincronizacion`, `IndicadorSincronizacion` | Saber si hay red y de quién es lo guardado, subir lo pendiente y mostrarlo |
| `sesion` | `ProveedorSesion`, `ClerkSesion`, `almacenClerk`, `clerkDiferido` | Cargar Clerk sin frenar la app |
| | `PantallaIngreso`, `InvitacionSesion`, `apariencia` | Pantalla e invitación a entrar, y sus colores |
| `legal` | `Terminos`, `useAceptacion` | Textos legales y su aceptación |
| `tour` | `BienvenidaInicial`, `RecorridoGuiado`, `pasosRecorrido` | Bienvenida y recorrido |
| `shell` | `BarraInferior`, `RindiFlotante`, `EstadoApp`, `AvisoGirar` | Barra, Rindi, punto de conexión y aviso de giro |
| | `CasosOffline`, `SkeletonPantallas`, `ui` | Atajos sin internet, siluetas de carga y clases comunes |
| | `useAplicarPreferencias`, `useVibracionToques`, `useNoLeidosRadar` | Tema, vibración y globo del Radar |

## `components/` · piezas visuales

| Archivos | Qué hacen |
| --- | --- |
| `LimiteBloque`, `LimitePestana` | Aíslan los fallos |
| `Skeleton`, `SkeletonSesion` | Siluetas mientras carga |
| `ManualCompareForm`, `CampoProductoManual`, `GuardarManual`, `cantidadManual`, `ConfirmarCantidad` | Formulario de Manual y confirmación de cantidades |
| `ControlesDuelo`, `Decimal`, `categoryLabels` | Unidad, IVA y promo; teclado decimal; nombres de categorías |
| `ResultadoComparacion`, `afiliacion` | Veredicto y descuento de afiliado |
| `CompararRendimiento`, `rendimiento`, `FechasEnvases`, `fechasRendimiento` | Comparar por usos o por días que dura |
| `ListaPresupuesto`, `ItemListaFila`, `FormItemLista`, `CalculadoraVuelto` | Lista, presupuesto y vuelto |
| `BarraDeshacer` | Aviso con «Deshacer» |
| `PriceAlertForm`, `RadarSummary` | Reportar una oferta y resumen de la semana |
| `EstadoServicio`, `PresentacionCuenta` | Estado técnico y ventajas de entrar |
| `radar/`: `BuscadorRadar`, `HistorialComparaciones`, `MuroRadar`, `TarjetasMuro`, `AccionesAlerta` | Buscador, historial y alertas |
| `radar/`: `MisReportes`, `misReportesLocal`, `useBoletinVivo`, `useBoletinRotativo` | Reportes propios y noticias |
| `cuenta/`: `PerfilCuenta`, `TarjetaApariencia`, `TarjetaCompras`, `TarjetaAyuda`, `TarjetaDatos`, `Interruptor` | Tarjetas de Cuenta |
| `rindi/`: `AvatarRindi`, `SaludoRindi`, `AtajosRindi`, `ConsultaRindi`, `RespuestaRindi`, `InvitacionRecorrido` | Partes de Rindi |
| `illustrations/`: `CompareDuelIllustration`, `FakeOfferAlertIllustration`, `SmartSavingsIllustration`, `tipos` | Dibujos |

## `contextos/`

| Archivo | Qué hace |
| --- | --- |
| `sesion.ts` | Quién entró y cómo salir |
| `entornoExpo.ts` | Red y cámara cuando corre en el celular |

## `services/` · red, almacenamiento y teléfono

| Archivos | Qué hacen |
| --- | --- |
| `repositorio`, `repositorioMock`, `repositorioSupabase`, `supabaseClient` | Guardar y leer datos |
| `almacenLocal` | Leer lo guardado sin perder datos |
| `colaSincronizacion`, `identidadEnvios` | Subir después lo hecho sin red, y dar a cada guardado su id para no duplicarlo |
| `duenoSesion` | Recordar qué cuenta guarda, para no mezclar personas |
| `errorRed` | Decide qué es un fallo de red y corta las esperas largas |
| `configPublica`, `featureRegistry` | Configuración, y bloques encendidos |
| `cargaDiferida`, `serviceWorker` | Descargar pestañas y usar la web sin conexión |
| `geminiRinde`, `mensajesLectura`, `cacheLecturas`, `cuotaIa` | Lectura de fotos, sus mensajes de error, su copia y el cupo |
| `guiaRindi`, `abrirRindi` | Consultas a Rindi y abrirlo desde otra pantalla |
| `boletinRadar`, `boletinVistos`, `alertasDescartadas`, `visitaRadar` | Noticias y lo ya visto en el Radar |
| `listaLocal`, `borradorManual`, `codigosLocales`, `historialPreciosLocal`, `preferenciasLocal`, `onboardingLocal` | Datos del teléfono |
| `registroSalud` | Fallos de pantalla y lecturas ahorradas, solo en el teléfono |
| `openFoodFacts`, `cacheFichasOff`, `lectorBarras` | Productos por código de barras, en foto o con la cámara en vivo |
| `storageFotos` | Subir la foto de una etiqueta a Supabase Storage |
| `tokenSesion`, `transporte` | Firma y envío de las peticiones |
| `compartirImagen`, `descargas`, `vibracion` | Compartir, descargar y vibrar |

## `lib/` · cálculos puros, y `data/` · textos fijos

| Archivos | Qué hacen |
| --- | --- |
| `evaluarDuelo`, `calculateRealCost`, `motor.types` | **El cálculo:** quién gana y cuánto se ahorra |
| `costoComparable`, `cantidadNeta`, `unidadesEcuador`, `promosIva`, `ajustesProducto` | Cantidades, libras y onzas, IVA y promociones |
| `ofertaAritmetica`, `reduflacion`, `veredicto` | Ofertas dudosas, «trae menos» y texto del resultado |
| `historialPrecios`, `resumenInicio`, `exportarHistorial` | Precio habitual, ahorro acumulado y exportar |
| `listaCompra`, `listaTexto`, `efectivoEcuador` | Lista, texto para WhatsApp y vuelto |
| `radar`, `radarNotificaciones`, `deduplicarAlertas`, `frescuraPrecio`, `rotarBoletin` | Resumen, avisos, repetidos y antigüedad |
| `fechaNoticia` | Día de una noticia en la zona de quien lee, nunca futuro |
| `buscarAyuda`, `filtroGuia` | Respuestas rápidas y filtro de consultas |
| `buscarPorCodigo`, `codigoUpcE`, `busquedaAproximada`, `normalizeText`, `textoNormal`, `nombresManual` | Códigos, búsquedas y nombres |
| `imagen`, `fotoEvidencia`, `hashImagen` | Preparar fotos para la IA y como evidencia sin ubicación |
| `tarjetaCompartir`, `tarjetaLista` | Dibujar el resultado y el recibo de la lista para compartir |
| `formato`, `decimal`, `cantidadEtiqueta`, `etiquetas`, `sesionGuardada`, `nuevoId` | Dinero, coma decimal, textos visibles, sesión previa e identificadores |
| `ayudaRinde`, `ayudaRindeMas`, `boletinLocal`, `demoAlerts`, `offlineComparisons` | Textos de ayuda, consejos y ejemplos ficticios |

## `schemas/` y `types/` · forma de los datos

| Archivos | Qué hacen |
| --- | --- |
| `rinde.schemas` | Productos, categorías, unidades, alertas y respuesta de la IA |
| `guardado.schemas`, `cola.schemas`, `listaCompra.schemas` | Lo guardado en el teléfono |
| `preferencias.schemas`, `codigos.schemas`, `historialPrecios.schemas`, `cuotaIa.schemas`, `salud.schemas` | Preferencias, códigos, precios vistos, cupo y registro de salud |
| `boletin.schemas`, `guia.schemas`, `openFoodFacts.schemas` | Respuestas de noticias, Rindi y Open Food Facts |
| `repositorio` | Operaciones de datos que usan las pantallas |
| `navegacion`, `imagen` | Pestañas y foto para la IA |

## Fuera de `src/`

| Carpeta | Qué hace |
| --- | --- |
| `landing/src/` | `Landing.tsx` ordena las secciones; `temas` son los colores; `vistas/`, `productos/` y `pasos/` son los dibujos |
| `worker/src/` | `index` recibe; `scanHandler` lee fotos, `guiaHandler` responde por Rindi y `boletinHandler` trae noticias |
| `scripts/` | Verificadores, preparación de Expo, exportar la web, compilar la APK (`compilar-apk`) y firmarla (`firmar-apk`) |
| `scripts/metro/` | Piezas de librerías que la web publicada no descarga; `scripts/medir-bundle.mjs` mide el peso |
| `tests/e2e/` | Pruebas en navegador, una por función |
