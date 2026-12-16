# Piloto: mercado contra supermercado

Objetivo: saber si Rinde ayuda a decidir en un mercado (carteles a mano, precios por libra o por funda) igual que en un supermercado (etiquetas impresas).

## Diseño

- 2 lugares: un mercado municipal y un supermercado de la misma ciudad.
- 6 a 10 personas voluntarias, 3 comparaciones cada una por lugar.
- Productos del mismo tipo en dos presentaciones (p. ej. arroz por libra y en funda de 2 kg).

## Eventos mínimos (sin fotos ni datos personales)

| Evento | Campos |
| --- | --- |
| `comparacion_inicio` | lugar (mercado/super), vía (foto/manual) |
| `lectura_resultado` | ok, incompleta o fallo; motivo genérico |
| `correccion_manual` | campos corregidos (precio, cantidad, unidad) |
| `veredicto_visto` | ganador A/B/empate, hubo promo (sí/no) |
| `abandono` | pantalla donde se cerró |

No se guarda la foto, el nombre del producto ni la ubicación exacta. Cada sesión usa un identificador aleatorio que se borra al terminar el piloto.

## Qué decidimos con los datos

- Si en el mercado la lectura falla más del 50 %, Manual pasa a ser la vía principal allí.
- Si las correcciones se concentran en la unidad (libra, funda), se añade esa unidad al formulario.
- Si el abandono ocurre antes del veredicto, revisar el tiempo de lectura con mala señal.

## Antes de empezar

- Consentimiento verbal y hoja informativa; nadie se identifica.
- Los eventos van a una tabla nueva con RLS; el contrato se anota en la bitácora de MASTER_SPEC antes de crearla.
