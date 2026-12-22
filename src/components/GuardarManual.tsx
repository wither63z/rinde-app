import { CATEGORIES, categorySchema, type Category } from '../schemas/rinde.schemas'
import { CATEGORY_LABEL } from './categoryLabels'
import { inputManual } from './CampoProductoManual'

interface Props {
  category: Category
  setCategory: (c: Category) => void
  valido: boolean
  guardando: boolean
}

export function GuardarManual({ category, setCategory, valido, guardando }: Props) {
  return (
    <div className="panel-rinde grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <label className="block min-w-0 text-sm font-semibold">
        Categoría de la comparación
        <select aria-label="Categoría de la comparación" className={inputManual} value={category}
          onChange={(event) => setCategory(categorySchema.parse(event.target.value))}>
          {CATEGORIES.map((value) => <option key={value} value={value}>{CATEGORY_LABEL[value]}</option>)}
        </select>
      </label>
      <button type="submit" disabled={!valido || guardando} className="boton-rinde min-h-12 sm:w-auto sm:px-8">
        {guardando ? 'Guardando…' : 'Guardar comparación'}
      </button>
    </div>
  )
}
