import type { Slot } from './duelSlots'

/** Id estable del selector de cada espacio, para devolverle el foco. */
export const idFoto = (slot: Slot) => `foto-producto-${slot}`
export const enfocarFoto = (slot: Slot) => requestAnimationFrame(() => document.getElementById(idFoto(slot))?.focus())
