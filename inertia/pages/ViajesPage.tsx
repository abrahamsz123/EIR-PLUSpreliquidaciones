import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import BusquedaViaje from '../components/BusquedaViaje'
import { Head } from '@inertiajs/react'

export default function ViajesPage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Búsqueda de Viajes" />
      <BusquedaViaje />
    </AuthenticatedLayout>
  )
}