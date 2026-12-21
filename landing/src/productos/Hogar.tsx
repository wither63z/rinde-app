import { Cuerpo, Letras, TINTA } from './Cuerpo'

/** Envases ficticios de limpieza y cuidado personal, apoyados en y=0. */
export function Detergente({ peso, grande = false }: { peso: string; grande?: boolean }) {
  const [w, h] = grande ? [150, 190] : [112, 146]
  const c = w / 2
  return (
    <Cuerpo w={w} h={h} color={TINTA} d={`M8-${h}H${w - 8}L${w}-${h - 12}V-8Q${c} 4 0-8V-${h - 12}Z`}>
      <path d={`M0-${h - 18}H${w}`} stroke="#fff" strokeWidth="2.5" strokeDasharray="6 4" />
      <circle cx={c} cy={-h * 0.44} r={w * 0.37} fill="var(--color-rinde)" />
      <circle cx={c - w * 0.22} cy={-h * 0.65} r={w * 0.07} fill="#fff" />
      <circle cx={c + w * 0.3} cy={-h * 0.64} r={w * 0.05} fill="#fff" />
      <circle cx={c + w * 0.18} cy={-h * 0.74} r={w * 0.035} fill="#fff" />
      <Letras x={c} y={-h * 0.41} t={w * 0.185} color="#fff">Detergente</Letras>
      <Letras x={c} y={-h * 0.09} t={w * 0.2} color="var(--color-percha)">{peso}</Letras>
    </Cuerpo>
  )
}

export function Champu() {
  return (
    <g>
      <Cuerpo w={78} h={156} color="#fff" d="M0-10Q0 0 10 0H68Q78 0 78-10V-122Q78-146 56-146H22Q0-146 0-122Z">
        <path d="M0-60q20-18 39 0t39 0V0H0z" fill="var(--color-oferta)" />
        <Letras x={39} y={-86} t={20}>Champú</Letras>
        <Letras x={39} y={-20} t={18} color="#fff">400 ml</Letras>
      </Cuerpo>
      <rect x="20" y="-172" width="38" height="27" rx="5" fill="var(--color-oferta)" stroke={TINTA} strokeWidth="3" />
    </g>
  )
}

export function Jabon() {
  return (
    <g>
      <Cuerpo w={88} h={150} color="var(--color-rinde)" d="M0-8Q0 0 8 0H80Q88 0 88-8V-86Q88-112 58-114H30Q0-112 0-86Z">
        <rect x="0" y="-78" width="88" height="50" fill="#fff" />
        <Letras x={44} y={-53} t={24}>Jabón</Letras>
        <Letras x={44} y={-35} t={15}>500 ml</Letras>
      </Cuerpo>
      <path d="M36-114V-134H52V-114M44-134V-150M20-150H56Q62-150 62-144H44" fill="#fff" stroke={TINTA} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  )
}
