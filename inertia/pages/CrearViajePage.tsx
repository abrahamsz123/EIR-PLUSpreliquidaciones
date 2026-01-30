import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import CrearViaje from '../components/CrearViaje'

export default function CrearViajePage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Nuevo Viaje" />
      
      {/* Animación suave para que se vea moderno */}
      <div className="animate-in fade-in duration-500">
        <CrearViaje />
      </div>
      
    </AuthenticatedLayout>
  )
}