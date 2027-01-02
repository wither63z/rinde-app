# Hoja de pruebas de Rinde v2

Cuatro tablas en CSV, para abrir en Excel, Google Sheets o LibreOffice. Preparadas el 24/12/2026. **Todavía no hay resultados con personas ni con teléfonos.**

| Archivo | Para qué | Estado |
| --- | --- | --- |
| `1-pruebas-fisicas.csv` | Una fila por prueba en teléfono real. Filas A1 a A12 e I1 a I8 copiadas de la lista del PR #68 (`docs/prueba-fisica.md`, aún sin fusionar). X1 y X2 salen de la [ronda simulada](../perfiles-simulados-30.md) | Todas «pendiente» |
| `2-piloto.csv` | Una fila por participante del [piloto de 10 minutos](../piloto-10min.md); columnas iguales a la [hoja de observación](../piloto-10min-hoja.md) | Vacía, P01 a P08 |
| `3-errores.csv` | Un error por fila, con su origen | E01 a E07 vienen de simulación |
| `4-correcciones.csv` | Qué se cambió por cada error y dónde se comprobó | C01 a C05 solo propuestas |

## Reglas

- **Origen separado:** en `3-errores.csv`, la columna `origen` dice «simulación», «prueba física» o «piloto». Un error de simulación no cuenta como confirmado hasta que aparece en una de las otras dos.
- **Conteos, no porcentajes:** `veces_observado` se escribe «2 de 6 personas». Los errores simulados dicen «0 de 0 personas» a propósito.
- **Verificado:** en `4-correcciones.csv`, `verificado_en` es «simulación», «teléfono» o «persona», con fecha. Solo «teléfono» o «persona» cuentan como probado ([CLAUDE.md](../../CLAUDE.md), sección Seguridad).
- Sin nombres, teléfonos, correos ni fotos de participantes. Las capturas de pantalla de las pruebas físicas usan solo datos ficticios.
- Si el PR #68 cambia su lista, actualizar aquí las filas A e I con el mismo número.
