import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleViaje from '../components/DetalleViaje'

// AGREGAMOS 'contadorEquipos' a los parámetros que recibe la página
export default function DetalleViajePage({ viaje, contadorEquipos }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Viaje ${viaje.codigo}`} />
      <div className="animate-in fade-in duration-500">
        {/* PASAMOS el contador al componente DetalleViaje */}
        <DetalleViaje viaje={viaje} contadorEquipos={contadorEquipos} />
      </div>
    </AuthenticatedLayout>
  )
}