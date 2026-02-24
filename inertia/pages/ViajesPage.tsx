import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import BusquedaViaje from '../components/BusquedaViaje'
import { Head } from '@inertiajs/react'

// Recibimos los datos que envía el controlador
export default function ViajesPage({ navieras, buques, viajes }: any) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Búsqueda de Viajes" />
      <div className="py-6">
        {/* Pasamos los datos al componente hijo */}
        <BusquedaViaje navieras={navieras} buques={buques} viajes={viajes} />
      </div>
    </AuthenticatedLayout>
  )
}