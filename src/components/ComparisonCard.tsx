import { UNIT_LABEL, verdictText, type ComparisonResult } from '../lib/calculateRealCost'

const cost = new Intl.NumberFormat('es-EC', {
  style: 'currency', currency: 'USD', maximumSignificantDigits: 4,
})

export function ComparisonCard({ result }: { result: ComparisonResult }) {
  return (
    <section className={`panel-rinde border-l-[6px] ${result.winner === 'empate' ? 'border-l-tinta' : 'border-l-rinde'}`} aria-label="Resultado">
      <h3 className={`precio text-xl ${result.winner === 'empate' ? 'text-tinta' : 'text-rinde'}`}>{verdictText(result)}</h3>
      <dl className="mt-3 space-y-2 text-sm">
        {([['A', result.a], ['B', result.b]] as const).map(([label, product]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt>{label} · {product.product_name}</dt>
            <dd className="precio shrink-0">{cost.format(product.unitCost)} / {UNIT_LABEL[product.unit]}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
