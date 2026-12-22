import { Cuerpo, Letras, TINTA } from './Cuerpo'

/** Envases ficticios de comida. Cada uno se apoya en y=0 y crece hacia arriba. */
export function Arroz({ peso, destacado = false }: { peso: string; destacado?: boolean }) {
  const tono = destacado ? '#fff' : TINTA
  return (
    <Cuerpo w={112} h={158} color={destacado ? 'var(--color-principal)' : '#fff'} d="M10-154H102L106-140C114-96 114-44 106-6Q56 4 6-6C-2-44-2-96 6-140Z">
      <path d="M0-138H112" stroke={tono} strokeWidth="2.5" strokeDasharray="5 4" />
      <Letras x={56} y={-98} t={30} color={tono}>Arroz</Letras>
      <circle cx="56" cy="-62" r="22" fill="var(--color-percha)" />
      {[[-9, -4, -30], [7, -7, 20], [0, 8, 75]].map(([x = 0, y = 0, giro = 0]) => (
        <ellipse key={giro} cx={56 + x} cy={-62 + y} rx="8" ry="3.6" fill="#fff" stroke={TINTA} strokeWidth="1.5" transform={`rotate(${giro} ${56 + x} ${-62 + y})`} />
      ))}
      <Letras x={56} y={-16} t={22} color={tono}>{peso}</Letras>
    </Cuerpo>
  )
}

export function Leche() {
  return (
    <g>
      <Cuerpo w={84} h={196} color="#fff" d="M0 0V-138L14-172H70L84-138V0Z">
        <rect y="-72" width="84" height="72" fill={TINTA} />
        <path d="M0-72q21-20 42 0t42 0v12H0z" fill={TINTA} />
        <path d="M0-138H84" stroke={TINTA} strokeWidth="2" opacity=".35" />
        <Letras x={42} y={-102} t={27}>Leche</Letras>
        <Letras x={42} y={-24} t={22} color="#fff">1 L</Letras>
      </Cuerpo>
      <rect x="12" y="-188" width="60" height="16" rx="2" fill="#fff" stroke={TINTA} strokeWidth="3" />
    </g>
  )
}

export function Aceite() {
  return (
    <g>
      <Cuerpo w={76} h={200} color="#e9b400" d="M0-8Q0 0 8 0H68Q76 0 76-8V-112C76-140 52-142 52-168V-184H24V-168C24-142 0-140 0-112Z">
        <rect y="-104" width="76" height="70" fill="#fff" />
        <Letras x={38} y={-68} t={23}>Aceite</Letras>
        <Letras x={38} y={-45} t={18} color="var(--color-principal)">900 ml</Letras>
      </Cuerpo>
      <rect x="20" y="-204" width="36" height="22" rx="4" fill="var(--color-principal)" stroke={TINTA} strokeWidth="3" />
    </g>
  )
}

export function Cafe() {
  return (
    <g>
      <Cuerpo w={90} h={122} color="#5b3420" d="M0-10Q0 0 10 0H80Q90 0 90-10V-92Q90-106 78-106H12Q0-106 0-92Z">
        <rect y="-82" width="90" height="56" fill="var(--color-percha)" />
        <Letras x={45} y={-55} t={26}>Café</Letras>
        <Letras x={45} y={-35} t={16}>200 g</Letras>
      </Cuerpo>
      <rect x="6" y="-128" width="78" height="24" rx="5" fill="var(--color-oferta)" stroke={TINTA} strokeWidth="3" />
      <path d="M20-124v16M34-124v16M48-124v16M62-124v16" stroke={TINTA} strokeWidth="2" opacity=".35" />
    </g>
  )
}

export function Galletas() {
  return (
    <Cuerpo w={172} h={84} color="var(--color-oferta)" d="M0-80L8-74V-6L0 0H172L164-6V-74L172-80Z">
      <Letras x={62} y={-44} t={27} color="#fff">Galletas</Letras>
      <Letras x={62} y={-18} t={18} color="#fff">400 g</Letras>
      {[126, 148].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-40" r="21" fill="#e3a857" stroke={TINTA} strokeWidth="2.5" />
          {[[-7, -8], [6, -5], [-3, 6], [9, 7]].map(([dx = 0, dy = 0]) => <circle key={dx} cx={x + dx} cy={-40 + dy} r="2.8" fill="#5b3420" />)}
        </g>
      ))}
    </Cuerpo>
  )
}

export function Atun() {
  return (
    <g>
      {[0, -50].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <Cuerpo w={104} h={50} color="#cfd8e3" d="M0-42V-6Q52 6 104-6V-42Q52-52 0-42Z">
            <rect y="-37" width="104" height="30" fill="var(--color-principal)" />
            <Letras x={52} y={-14} t={21} color="#fff">Atún</Letras>
          </Cuerpo>
        </g>
      ))}
    </g>
  )
}
