import { cloneElement, useState, useSyncExternalStore, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { AccountPage } from '../../../src/pages/AccountPage'
import { SesionContext } from '../../../src/features/sesion/contexto'
import { almacenClerk } from '../../../src/features/sesion/almacenClerk'
import '../../../src/index.css'

// Usuario sintético. No requiere un proyecto o una sesión real de Clerk.
const usuario = {
  id: 'perfil-qa',
  nombre: 'Nombre Apellido Apellido de Prueba',
  email: 'correo.muy.largo.para.probar.el.ajuste.en.telefonos@example.test',
}

function PortalDePrueba({ salir }: { salir: () => void }) {
  const { huecos } = useSyncExternalStore(almacenClerk.suscribir, almacenClerk.leer)
  const [abierto, setAbierto] = useState(false)
  return [...huecos].map(([id, hueco]) => {
    if (hueco.tipo === 'SignOutButton') {
      const boton = hueco.props.children as ReactElement<{ onClick: () => void }>
      return createPortal(cloneElement(boton, { onClick: salir }), hueco.nodo, id)
    }
    if (hueco.tipo !== 'UserButton') return null
    const estilos = hueco.props.appearance?.elements
    return createPortal(
      <div className={typeof estilos?.rootBox === 'string' ? estilos.rootBox : 'w-40'}>
        <button type="button" aria-label="Abrir menú de la cuenta" className={`rounded-full bg-percha text-tinta ${estilos?.userButtonTrigger ?? 'size-7'}`}
          aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>N</button>
        {abierto && <span role="status">Menú de prueba abierto</span>}
      </div>, hueco.nodo, id,
    )
  })
}

function Fixture() {
  const [activa, setActiva] = useState(true)
  const esNativo = new URLSearchParams(location.search).has('native')
  const salir = () => setActiva(false)
  return (
    <SesionContext.Provider value={{ clerk: true, cargando: false, usuario: activa ? usuario : null, salirNativo: esNativo ? async () => salir() : undefined }}>
      <main className="mx-auto max-w-md p-4 lg:max-w-5xl">
        <AccountPage conectado={false} online iaLista={false} repetir={() => {}} />
      </main>
      <PortalDePrueba salir={salir} />
    </SesionContext.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<Fixture />)
