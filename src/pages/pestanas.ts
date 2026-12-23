import { lazy } from 'react'
import { conCargaError } from '../services/cargaDiferida'

/** Pestañas bajo demanda (skeleton mientras llegan). El Escáner va en el paquete inicial. */
const cargarCuenta = conCargaError(() => import('./AccountPage'))
const cargarManual = conCargaError(() => import('./ManualComparisonPage'))
const cargarRadar = conCargaError(() => import('./SavingsRadar'))
const cargarRindi = conCargaError(() => import('./RindiPage'))

export const AccountPage = lazy(() => cargarCuenta().then((m) => ({ default: m.AccountPage })))
export const ManualComparisonPage = lazy(() => cargarManual().then((m) => ({ default: m.ManualComparisonPage })))
export const RindiPage = lazy(() => cargarRindi().then((m) => ({ default: m.RindiPage })))
export const SavingsRadar = lazy(() => cargarRadar().then((m) => ({ default: m.SavingsRadar })))

/** Se descargan al iniciar para que funcionen sin red. Si una falla, su pestaña avisa al abrirla. */
export function precargarPestanas(): void {
  void Promise.allSettled([cargarManual(), cargarRadar(), cargarRindi(), cargarCuenta()])
}
