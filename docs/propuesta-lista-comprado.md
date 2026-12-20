# Propuesta: marcar «comprado» y lo pagado en la lista

Estado: **implementado el 20/12/2026** (ver `docs/bitacora-contratos-dic-2026.md`, sección 3). Se conserva la propuesta como registro.

## Lo que hay hoy (verificado el 15/12/2026)

- Cada ítem tiene `precio` (lo previsto) y `ahorro`. No existe «comprado» ni «pagado».
- Mejora ya hecha dentro del contrato: el precio de cada ítem se edita en la lista y el saldo «te quedan $X» se ve siempre que hay tope (`cambiarPrecio` en `src/lib/listaCompra.ts`).

## Cambio propuesto

```ts
// itemListaSchema
pagado: z.number().finite().nonnegative().optional(), // presente = comprado; ausente = pendiente
```

- Opcional: las listas guardadas (`rinde:lista:v1`) siguen siendo válidas sin migrar.
- `estadoPresupuesto` sumaría `pagado ?? precio` y daría además `pendiente` (lo que falta por comprar).
- Desmarcar = quitar `pagado`; el saldo vuelve al previsto.
- El texto para WhatsApp marcaría `[x]` en lo comprado; `importarTexto` lo leería.
- Pruebas: marcar, editar lo pagado, desmarcar y lista antigua sin el campo.
