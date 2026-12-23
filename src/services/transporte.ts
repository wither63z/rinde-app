export interface PeticionNativa {
  url: string
  metodo: string
  cabeceras: [string, string][]
  cuerpo: string | null
}

export interface RespuestaNativa {
  estado: number
  cabeceras: [string, string][]
  cuerpo: string | null
}

/** Lo lanza src/expo/serviciosNativos.ts si la dirección no es de Rinde. */
export const DESTINO_AJENO = 'Destino de red ajeno a Rinde'

export type SolicitarNativo = (request: PeticionNativa) => Promise<RespuestaNativa>
let transporte: SolicitarNativo | undefined

export function registrarTransporte(fn?: SolicitarNativo) {
  transporte = fn
}

/** Entrada: petición · Proceso: fetch web o puente Expo · Salida: respuesta HTTP. */
export async function fetchRinde(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (!transporte) return fetch(input, init)
  const request = new Request(input, init)
  request.signal.throwIfAborted()
  const result = await transporte({
    url: request.url,
    metodo: request.method,
    cabeceras: Array.from(request.headers.entries()),
    cuerpo: request.body ? await request.text() : null,
  }).catch((e: unknown): never => {
    const motivo = e instanceof Error ? e.message : String(e)
    // Un destino no permitido es un error de la app. Lo demás es red, con textos distintos en cada sistema.
    throw motivo.includes(DESTINO_AJENO) ? e : new TypeError(`network: ${motivo}`)
  })
  request.signal.throwIfAborted()
  return new Response(result.cuerpo, { status: result.estado, headers: result.cabeceras })
}
