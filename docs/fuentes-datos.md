# Fuentes gratuitas de productos, precios y noticias

Revisado el 15/12/2026 con consultas reales (curl) donde se indica. Las noticias por RSS ya están en el Worker (worker/src/boletinRss.ts), probadas en local y sin desplegar; lo demás no está integrado.

## Productos y precios

| Fuente | Qué da | Costo y licencia | Cobertura en Ecuador | Veredicto |
| --- | --- | --- | --- | --- |
| Amazon Creators API (reemplaza a PA-API 5, que ya responde 403) | Nombre, foto y precio de Amazon por ASIN | Sin tarifa, pero exige ser Associate con 10 ventas en 30 días; se pierde el acceso tras 30 días sin ventas; prohíbe guardar imágenes | No hay tienda Amazon de Ecuador; precios en USD de EE. UU., no de percha | Descartado |
| Open Food Facts | Nombre, marca, cantidad neta y foto por código de barras | Gratis, sin clave para leer; ODbL (citar y compartir cambios) | 2 397 productos con país Ecuador (consulta del 15/12) | En uso (20/12/2026): el lector de código completa nombre y gramaje |
| Open Prices (de Open Food Facts) | Precio por código, tienda (OpenStreetMap) y fecha, con foto de prueba | Gratis, sin clave para leer; ODbL | 4 precios de Ecuador (consulta del 15/12) | Útil solo si Rinde aporta precios; hoy casi vacío |
| Webs de Supermaxi, Tía, Mi Comisariato, Akí | Precios de catálogo | Sin API pública; extraerlos va contra sus condiciones de uso | Alta | Descartado: no hacer scraping |
| GS1 Ecuador | Registro oficial de códigos | De pago, para empresas | Alta | No aplica |

### Propuesta

1. Lector de código → Open Food Facts: rellenar nombre y cantidad, nunca el precio.
2. Precios: siguen saliendo de la foto o de Manual (la persona confirma).
3. Opcional: con consentimiento, enviar a Open Prices el precio confirmado con su tienda; así crece una base abierta para Ecuador. Requiere cuenta de OFF del proyecto y revisar ODbL.

## Noticias de Ecuador sin Gemini

Prueba de feeds RSS el 15/12 (respuesta HTTP y cantidad de notas):

| Feed | Estado |
| --- | --- |
| El Universo (`/arc/outboundfeeds/rss/?outputType=xml`) | 200, 100 notas |
| El Comercio (`/feed/`) | 200, 20 notas |
| Banco Central del Ecuador (`bce.fin.ec/feed/`) | 200, 10 notas |
| INEC, Ecuador en cifras (`ecuadorencifras.gob.ec/feed/`) | 200, 10 notas |
| Primicias, Expreso, Google News | redirigen (301/302); revisar la URL final antes de usarlos |

### Cómo sería sin engañar

- Un Cron Trigger del Worker (incluido en el plan gratis de Cloudflare) lee los feeds cada 6 horas.
- Filtra por palabras: precio, IVA, canasta, inflación, combustible, arancel.
- Guarda solo titular, medio, fecha y enlace. Sin resumen generado: la persona lee la nota en el medio.
- Rota: las 5 más nuevas de los últimos 7 días, sin repetir titulares parecidos.
- Si no hay notas válidas, el Radar muestra los consejos locales (como hoy).
- Antes de publicar, revisar las condiciones de uso de cada medio sobre su RSS.

## Siguiente paso

Implementar primero el cruce con Open Food Facts en el lector de código y después el Cron de RSS en el Worker, cada uno en su rama con pruebas.
