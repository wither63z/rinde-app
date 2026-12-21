/** Dos fundas de arroz ficticio en la percha, dentro del encuadre de la cámara. SVG propio con los colores de marca. */
function Funda({ x, y, w, h, nombre, peso, oscura }: { x: number; y: number; w: number; h: number; nombre: string; peso: string; oscura: boolean }) {
  const tinta = oscura ? '#fff' : 'var(--color-tinta)'
  const medio = x + w / 2
  return (
    <g>
      <path d={`M${x + 6} ${y}h${w - 12}l4 10c5 ${h * 0.3} 5 ${h * 0.6} 0 ${h - 10}q-${w / 2 - 2} 7-${w - 4} 0c-5-${h * 0.4}-5-${h * 0.7} 0-${h - 10}z`}
        fill={oscura ? 'var(--color-rinde)' : '#fff'} stroke="var(--color-tinta)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M${x + 4} ${y + 9}h${w - 8}`} stroke={tinta} strokeWidth="2" strokeDasharray="3 3" />
      <text x={medio} y={y + h * 0.38} textAnchor="middle" fontSize="15" fontWeight="800" fill={tinta}>{nombre}</text>
      <path d={`M${medio - 9} ${y + h * 0.56}q9-13 18 0q-9 11-18 0z`} fill="var(--color-percha)" stroke="var(--color-tinta)" strokeWidth="1.5" />
      <text x={medio} y={y + h * 0.86} textAnchor="middle" fontSize="17" fontWeight="800" fill={tinta}>{peso}</text>
    </g>
  )
}

function Cartel({ x, letra, precio }: { x: number; letra: string; precio: string }) {
  return (
    <g>
      <rect x={x} y="138" width="86" height="30" rx="3" fill="var(--color-percha)" stroke="var(--color-tinta)" strokeWidth="1.5" />
      <text x={x + 10} y="159" fontSize="14" fontWeight="800" fill="var(--color-tinta)">{letra}</text>
      <text x={x + 77} y="160" textAnchor="end" fontSize="19" fontWeight="800" fill="var(--color-tinta)">{precio}</text>
    </g>
  )
}

export function PerchaArroz({ precioA, precioB }: { precioA: string; precioB: string }) {
  return (
    <svg viewBox="0 0 300 180" className="block w-full rounded-2xl bg-white">
      <Funda x={52} y={26} w={78} h={100} nombre="Arroz" peso="5 lb" oscura />
      <Funda x={174} y={36} w={70} h={90} nombre="Arroz" peso="2 kg" oscura={false} />
      <rect y="126" width="300" height="9" fill="var(--color-tinta)" />
      <Cartel x={48} letra="A" precio={precioA} />
      <Cartel x={166} letra="B" precio={precioB} />
      <path d="M12 34V14h20M288 34V14h-20M12 150v18h20M288 150v18h-20" stroke="var(--color-rinde)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
