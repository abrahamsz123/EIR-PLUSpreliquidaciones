import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleViaje from '../components/DetalleViaje'

export default function DetalleViajePage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Detalle del Viaje" />
      <div className="animate-in fade-in duration-500">
        <DetalleViaje />
      </div>
    </AuthenticatedLayout>
  )
}