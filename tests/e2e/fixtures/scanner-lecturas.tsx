import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SesionContext } from '../../../src/contextos/sesion'
import { useDatosInicio } from '../../../src/features/scanner/useDatosInicio'
import { ResumenInicio } from '../../../src/features/scanner/ResumenInicio'
import { AccionesResultado } from '../../../src/features/scanner/AccionesResultado'
import { registrarDueno } from '../../../src/services/duenoSesion'
import { registrarToken } from '../../../src/services/tokenSesion'
import type { AiProductExtraction } from '../../../src/schemas/rinde.schemas'
import '../../../src/index.css'

const producto: AiProductExtraction = { product_name: 'Ana', price: 2, quantity: 100, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' }
registrarDueno('ana_demo')
registrarToken(async () => 'ana_demo')

function Vista() {
  const datos = useDatosInicio()
  const [resultado, ver] = useState(false)
  return (
    <main>
      <button type="button" onClick={() => void datos.recargar()}>Prueba: refrescar</button>
      <button type="button" onClick={() => ver(true)}>Prueba: resultado de foto ficticia</button>
      <ResumenInicio datos={datos} />
      {resultado && <AccionesResultado a={producto} b={null} conFoto={{ A: true, B: false }} datos={datos}
        outcome={{ status: 'ok', comparison: null, extraction: { products: [producto] } }} />}
    </main>
  )
}
function Fixture() {
  const [cuenta, cambiar] = useState('ana_demo')
  const [visible, ocultar] = useState(true)
  const entrarBeto = () => { registrarToken(async () => 'beto_demo'); registrarDueno('beto_demo'); cambiar('beto_demo') }
  return <SesionContext.Provider value={{ clerk: true, cargando: false, usuario: { id: cuenta, nombre: cuenta, email: null } }}>
    <button type="button" onClick={entrarBeto}>Prueba: entra Beto</button>
    <button type="button" onClick={() => ocultar(v => !v)}>Prueba: cambiar vista</button>
    {visible && <Vista />}
  </SesionContext.Provider>
}
createRoot(document.getElementById('root')!).render(<Fixture />)
