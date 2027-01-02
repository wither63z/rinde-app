import { useState, type ReactNode } from 'react'
import { VERSION_TERMINOS, useAceptacion } from './useAceptacion'

function Condiciones() {
  return (
    <div className="space-y-3 leading-relaxed">
      <p className="text-sm font-semibold text-gris">Versión {VERSION_TERMINOS} · Borrador para revisión</p>
      <p><strong>Compara con cuidado.</strong> Rinde te ayuda a comparar el costo por cantidad, unidad o uso. Los resultados son orientativos. Confirma el precio en caja, el contenido y las condiciones de cada oferta antes de comprar.</p>
      <p><strong>Revisa las etiquetas.</strong> La lectura automática puede equivocarse. Comprueba los datos y corrígelos a mano. Usa solo fotos que puedas compartir y evita rostros, recibos y datos personales.</p>
      <p><strong>Participa en Radar con respeto.</strong> Comparte información de compras que puedas comprobar. Evita reportes falsos, publicidad repetida y datos de otras personas. Los precios pueden cambiar entre tiendas y fechas.</p>
    </div>
  )
}

function Privacidad() {
  return (
    <details className="rounded-xl border border-borde px-4">
      <summary className="cursor-pointer py-3 font-semibold">Aviso de privacidad</summary>
      <div className="space-y-3 pb-4 leading-relaxed">
        <p><strong>En este dispositivo.</strong> Rinde guarda la versión aceptada en el almacenamiento local, sin vincularla a una cuenta. Si borras los datos o el almacenamiento está bloqueado, volverá a pedírtela. También puede guardar preferencias, listas, historial y resultados de lecturas para reutilizarlos.</p>
        <p><strong>Fotos e inteligencia artificial.</strong> Cuando solicitas comparar por foto y no hay una lectura guardada, Rinde envía las imágenes comprimidas a su servidor para que Google Gemini extraiga los datos de las etiquetas. Según el servicio utilizado, Google puede usar el contenido para mejorar sus productos y someterlo a revisión humana. Puedes comparar a mano sin enviar fotos.</p>
        <p><strong>Códigos de barras.</strong> Al buscar un producto, Rinde puede consultar su código en Open Food Facts para completar el nombre y la cantidad.</p>
        <p><strong>Cuenta y comunidad.</strong> Si inicias sesión, Clerk gestiona el acceso. Rinde puede guardar tu perfil, comparaciones y reportes en Supabase. Los datos pendientes pueden sincronizarse al volver la conexión. Los reportes verificados pueden ser visibles para otras personas en Radar.</p>
        <p><strong>Fotos en los reportes.</strong> Adjuntar una foto a un reporte de Radar es opcional y requiere iniciar sesión. Rinde la reduce, le quita la ubicación y otros datos ocultos del archivo, y la guarda en Supabase dentro de una carpeta privada de tu cuenta. Pueden verla tú y las personas que revisan los reportes; no se publica en Radar. Retirar el reporte o borrar los datos de este dispositivo no borra la foto.</p>
        <p>Aceptar los términos no autoriza todos los usos de tus datos. Este aviso está en revisión. Faltan la identidad y el contacto del responsable, las bases del tratamiento, los plazos de conservación, las transferencias y el canal para ejercer tus derechos.</p>
      </div>
    </details>
  )
}

export function DocumentosCuenta() {
  return (
    <section className="panel-rinde order-7 space-y-3 lg:col-span-2">
      <h2 className="titular text-xl">Términos y privacidad</h2>
      <details className="rounded-xl border border-borde px-4 pb-1">
        <summary className="cursor-pointer py-3 font-semibold">Términos y Condiciones de Rinde</summary>
        <Condiciones />
      </details>
      <Privacidad />
    </section>
  )
}

export function PrimeraVisita({ aceptar }: { aceptar: () => void }) {
  const [marcada, marcar] = useState(false)
  return (
    <main className="marco-rinde mx-auto max-w-2xl px-4 pt-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] sm:py-12">
      <div className="panel-rinde space-y-5">
        <h1 className="titular text-3xl">Términos y Condiciones de Rinde</h1>
        <Condiciones />
        <Privacidad />
        <label className="flex min-h-11 cursor-pointer items-start gap-3 font-semibold">
          <input type="checkbox" className="mt-0.5 size-6 shrink-0 accent-tinta" checked={marcada} onChange={e => marcar(e.target.checked)} />
          He leído y estoy de acuerdo con los Términos y Condiciones de Rinde
        </label>
        <button type="button" className="boton-rinde" disabled={!marcada} onClick={() => { if (marcada) aceptar() }}>Continuar</button>
      </div>
    </main>
  )
}

export function Acceso({ children }: { children: ReactNode }) {
  const { aceptado, aceptar } = useAceptacion()
  return aceptado ? children : <PrimeraVisita aceptar={aceptar} />
}
