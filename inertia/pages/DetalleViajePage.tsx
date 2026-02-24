import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleViaje from '../components/DetalleViaje'

export default function DetalleViajePage({ viaje }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Viaje ${viaje.codigo}`} />
      <div className="animate-in fade-in duration-500">
        <DetalleViaje viaje={viaje} />
      </div>
    </AuthenticatedLayout>
  )
}