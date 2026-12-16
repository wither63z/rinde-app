/**
 * Rindi animado (sin boca): en reposo flota y parpadea; mientras espera la respuesta mira hacia
 * arriba y de lado a lado, pensando; al responder cierra los ojos en dos arcos, contento.
 * prefers-reduced-motion apaga todo el movimiento (index.css). Solo props.
 */
export function AvatarRindi({ feliz = false, pensando = false, tamano = 56 }: { feliz?: boolean; pensando?: boolean; tamano?: number }) {
  const trazo = { stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const
  return (
    <span aria-hidden="true" className="rindi-flota inline-grid shrink-0 place-items-center rounded-[28%] bg-percha text-[#13233f] shadow-[0_10px_20px_-10px_rgb(19_35_63/.5)]"
      style={{ width: tamano, height: tamano }}>
      <svg viewBox="0 0 48 48" width={tamano * 0.72} height={tamano * 0.72}>
        <path d="M20 7h4v6" {...trazo} />
        <path d="M15 13h18a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5H19l-6 5v-5.5A5 5 0 0 1 10 30V18a5 5 0 0 1 5-5z" {...trazo} />
        <path d="M5 22v5M43 22v5" {...trazo} />
        {feliz ? (
          <g className="rindi-contento">
            <path d="M15.5 26q3-4.5 6 0M26.5 26q3-4.5 6 0" {...trazo} strokeWidth={3.4} />
          </g>
        ) : pensando ? (
          <g className="rindi-piensa">
            <rect x="19" y="18.5" width="3.4" height="5" rx="1.7" fill="currentColor" />
            <rect x="28.6" y="18.5" width="3.4" height="5" rx="1.7" fill="currentColor" />
          </g>
        ) : (
          <g className="rindi-parpadeo">
            <rect x="17.5" y="21" width="3.4" height="6" rx="1.7" fill="currentColor" />
            <rect x="27.1" y="21" width="3.4" height="6" rx="1.7" fill="currentColor" />
          </g>
        )}
      </svg>
    </span>
  )
}
