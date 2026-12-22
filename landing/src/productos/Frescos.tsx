import { Cuerpo, Letras, TINTA } from './Cuerpo'

/** Productos ficticios de refrigerador, apoyados en y=0. */
export function Jugo({ peso, grande = false }: { peso: string; grande?: boolean }) {
  const e = grande ? 1.24 : 1
  return (
    <g transform={`scale(${e})`}>
      <Cuerpo w={82} h={132} color="#f08a24" d="M0-10Q0 0 10 0H72Q82 0 82-10V-78C82-100 56-100 56-116H26C26-100 0-100 0-78Z">
        <rect y="-74" width="82" height="50" fill="#fff" />
        <Letras x={41} y={-49} t={23}>Jugo</Letras>
        <Letras x={41} y={-31} t={16} color="var(--color-principal)">{peso}</Letras>
      </Cuerpo>
      <rect x="22" y="-132" width="38" height="18" rx="4" fill="var(--color-principal)" stroke={TINTA} strokeWidth="3" />
    </g>
  )
}

export function Huevos() {
  return (
    <g>
      {[22, 58, 94, 130].map((x, i) => <ellipse key={x} cx={x} cy="-40" rx="17" ry="23" fill={i % 2 ? '#fff' : '#e9b98a'} stroke={TINTA} strokeWidth="3" />)}
      <Cuerpo w={152} h={42} color="#b9c3bd" d="M0-40Q22-26 40-40Q58-26 76-40Q94-26 112-40Q130-26 152-40L144 0H8Z">
        <Letras x={76} y={-9} t={18}>Huevos</Letras>
      </Cuerpo>
    </g>
  )
}

export function Yogur({ rojo = false }: { rojo?: boolean }) {
  const tono = rojo ? 'var(--color-oferta)' : '#7a4fa3'
  return (
    <g>
      <Cuerpo w={66} h={80} color="#fff" d="M0-76H66L58 0H8Z">
        <path d="M0-30q16-12 33 0t33 0V0H0z" fill={tono} />
        <Letras x={33} y={-44} t={20}>Yogur</Letras>
      </Cuerpo>
      <rect x="-4" y="-86" width="74" height="12" rx="4" fill={tono} stroke={TINTA} strokeWidth="3" />
    </g>
  )
}

export function Queso() {
  return (
    <Cuerpo w={118} h={70} color="#ffe58a" d="M0-34L104-68Q118-54 118-34V0H0Z">
      <path d="M0-34H118" stroke={TINTA} strokeWidth="3" />
      {[[24, -14, 8], [58, -20, 6], [92, -13, 9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#e9b400" stroke={TINTA} strokeWidth="2" />)}
    </Cuerpo>
  )
}

export function Lechuga() {
  return (
    <g fill="#5fae4b" stroke={TINTA} strokeWidth="3" strokeLinejoin="round">
      <path d="M8-8C-14-30-4-62 18-64C20-90 56-100 68-82C92-94 118-74 108-52C128-34 112-4 92 0H26Q14 0 8-8Z" />
      <path d="M58 0C36-20 32-46 58-66C84-46 82-20 58 0Z" fill="#a8d890" />
      <path d="M58-4V-52M58-20L44-34M58-30L72-44" fill="none" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}

function Redondo({ x, y = 0, r, color }: { x: number; y?: number; r: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y - r})`}>
      <circle r={r} fill={color} stroke={TINTA} strokeWidth="3" />
      <ellipse cx={-r * 0.38} cy={-r * 0.36} rx={r * 0.2} ry={r * 0.32} fill="#fff" opacity=".5" transform="rotate(35)" />
      <path d={`M0-${r - 4}q2-10 10-12`} fill="none" stroke="#2f6b2a" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

export function Tomates() {
  return <g><Redondo x={26} r={26} color="#d8352f" /><Redondo x={80} r={28} color="#d8352f" /><Redondo x={54} y={-40} r={24} color="#e4483f" /></g>
}

export function Frutas() {
  return (
    <g>
      {[[28, '#d8352f'], [84, '#7cb342'], [140, '#f08a24'], [196, '#d8352f'], [252, '#7cb342'], [308, '#f08a24']].map(([x, color]) => (
        <Redondo key={x} x={Number(x)} r={28} color={String(color)} />
      ))}
    </g>
  )
}

export function Salsa() {
  return (
    <g>
      <Cuerpo w={50} h={118} color="var(--color-oferta)" d="M0-8Q0 0 8 0H42Q50 0 50-8V-78Q50-96 32-104H18Q0-96 0-78Z">
        <rect y="-68" width="50" height="34" fill="#fff" />
        <Letras x={25} y={-45} t={17}>Salsa</Letras>
      </Cuerpo>
      <path d="M17-104L22-122H28L33-104Z" fill="#fff" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
    </g>
  )
}
