# Recorridos simulados de Rinde v2 (24/12/2026)

**Esto no es una prueba con personas.** Son recorridos simulados, hechos leyendo el código de `main` en `e0f66c5`, con personas inventadas. No se midió tiempo ni éxito, y no hay tasas de adopción. Sirven para elegir qué observar en el [piloto de 10 minutos](piloto-10min.md).

En esta sesión no se ejecutó la app: hacerlo pide `npm ci`, que espera el visto bueno de William. Cada hallazgo indica el archivo donde se ve. Lo marcado «a comprobar» necesita pantalla, lector de pantalla o una persona real.

## Personas ficticias

| Persona | Edad y oficio | Uso del celular | Qué la frena |
| --- | --- | --- | --- |
| Rosa | 67, costurera jubilada | Bajo: WhatsApp y llamadas | Letra pequeña, textos largos, miedo a «dañar algo» |
| Diego | 34, repartidor en moto | Medio, con una mano y con prisa | Pantallas largas, teclear mucho |
| Mariela | 45, docente | Medio-alto | Desconfía de las promociones |
| Luis | 52, contador | Alto, en PC con teclado | Que el cálculo no cuadre con el suyo |
| Jorge | 58, chofer con baja visión | Medio, con TalkBack y texto grande | Botones sin nombre, avisos que no se leen |
| Kevin | 19, estudiante | Alto | No lee: toca lo primero que ve |

## Tarea 1: primera visita y comparar dos productos a mano

Caso: arroz de 1 kg a $1,70 contra arroz de 5 lb a $3,60 (ficticios). Respuesta correcta: conviene el de 5 lb, unos 7 % menos por la misma cantidad.

Camino en el código: Términos (casilla y «Continuar») → Bienvenida («Empezar») → Escáner → «Escribir los precios a mano» → Manual → veredicto sin botón → «Guardar comparación».

| Hallazgo | Quién | Dónde | Gravedad |
| --- | --- | --- | --- |
| La pantalla de términos es lo primero y es el texto más largo de la app. «Continuar» queda desactivado sin decir que falta marcar la casilla | Rosa, Kevin | `src/features/legal/Terminos.tsx` | Media |
| La unidad empieza en gramos. Quien escribe «1» pensando en 1 kg compara 1 g y ve «Más del 99 % de diferencia» | Rosa, Diego, Kevin | `src/lib/ajustesProducto.ts` (`ajustesDesde`), `CampoProductoManual.tsx` | **Alta, a comprobar** |
| «¿En qué viene?» está debajo del nombre y de dos filas de botones, lejos de «Cantidad» | Rosa, Jorge | `src/components/CampoProductoManual.tsx` | Media |
| El atajo «1 kg» pone cantidad y unidad de un toque; para «5 lb» no hay atajo y hay que cambiar la lista | Diego | mismo archivo | Baja |
| El veredicto aparece solo, sin botón. Bien para Diego y Kevin; Rosa puede buscar un botón «Calcular» | Rosa | `ManualCompareForm.tsx` | A comprobar |
| El veredicto dice quién conviene con icono y texto, no solo color | Jorge | `ResultadoComparacion.tsx` | Bien |
| La línea «en 4 compras ahorras…» suma una cifra más que leer | Rosa, Mariela | `ManualCompareForm.tsx` | Baja |

Pasos que podrían sobrar: la casilla de términos antes de poder mirar nada, y elegir categoría antes de guardar (es opcional y empieza en «Otro», así que no bloquea).

## Tarea 2: una promoción

Caso: detergente A de 1 L a $2,40 con «Lleva 3, paga 2» contra B de 3 L a $5,10. Respuesta correcta: conviene A si llevas los tres, unos 6 % menos por la misma cantidad. Sin la promoción convendría B.

| Hallazgo | Quién | Dónde | Gravedad |
| --- | --- | --- | --- |
| La promoción está dentro de «Promoción, descuento e IVA», plegado. Hay que adivinar que está ahí | Rosa, Diego, Kevin | `src/components/ControlesDuelo.tsx` | **Alta, a comprobar** |
| Las opciones usan palabras de cartel («Lleva 3, paga 2»), no «3x2» | Mariela, Rosa | mismo archivo | Bien |
| El resultado aclara la condición: llevar 3 unidades y lo que se paga en total | Mariela, Luis | `ResultadoComparacion.tsx` | Bien |
| «¿Tienes descuento de afiliado?» y el IVA aparecen junto a la promoción. Son tres decisiones en un bloque | Rosa | `ControlesDuelo.tsx` | Media |
| El atajo «Revisar un 3×2» del Escáner abre ese bloque ya desplegado | Diego, Kevin | `CasosOffline.tsx`, `ManualComparisonPage.tsx` | Bien |

## Tarea 3: encontrar el historial

| Hallazgo | Quién | Dónde | Gravedad |
| --- | --- | --- | --- |
| Tras guardar aparecen «Comparación guardada.» y «Ver historial» | Todas | `ManualComparisonPage.tsx` | Bien |
| Más tarde, ninguna pestaña dice «Historial». Está en Radar (bajo el buscador y el resumen) y en Cuenta («Ver historial», arriba) | Rosa, Jorge, Kevin | `BarraInferior.tsx`, `SavingsRadar.tsx`, `AccountPage.tsx` | **Alta, a comprobar** |
| Radar se presenta como ofertas y alertas de otros compradores; quien busca lo suyo puede no entrar | Mariela | `SavingsRadar.tsx` | Media |
| Al abrir el historial desde «Ver historial», el título recibe el foco, así que TalkBack lo anuncia | Jorge | `HistorialComparaciones.tsx` | Bien |

## Accesibilidad vista en el código

- Botones de al menos 44 px de alto (`min-h-11`) en Manual, promoción e historial.
- La bienvenida es un diálogo con foco en el título y se cierra con Escape.
- Los botones «+$0,10» y de cantidad tienen nombre propio para el lector de pantalla.
- El resultado está dentro de dos zonas `aria-live` (formulario y veredicto). **A comprobar con TalkBack** si se anuncia dos veces.
- No se comprobó contraste, zoom al 200 % ni pantalla de 320 px en esta sesión; Dot lo probó el 23/12 en ramas ya integradas (issue #43).

## Arreglos anteriores que se vuelven a mirar

Se revisó en el código de `main` que siguen presentes: «Empezar» como acción principal de la bienvenida, la confirmación de cantidades como «1.000 g», «Ver historial» tras guardar y en Cuenta, y el aviso de que lo del invitado se queda en el teléfono.

[guia-revision.md](guia-revision.md) habla de «Probar ejemplo» en «Casos sin internet», pero ese bloque ya no carga ejemplos. Conviene corregir esa guía aparte.

## Qué llevar al piloto

1. Si la unidad en gramos lleva a comparar mal (tarea 1).
2. Si encuentran la promoción plegada sin ayuda (tarea 2).
3. Por dónde buscan el historial y si lo encuentran (tarea 3).
4. Si alguien se detiene en los términos antes de empezar.

Ninguno de estos puntos pide una función nueva. Si el piloto los confirma, el cambio sería de orden, texto o valor inicial, y se decide con William.
