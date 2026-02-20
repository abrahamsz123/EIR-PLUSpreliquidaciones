import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioCrearBLHouse from '../components/CrearBLHouse'

export default function CrearBLHousePage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Nuevo BL House" />
      <div className="animate-in fade-in duration-500">
        <FormularioCrearBLHouse />
      </div>
    </AuthenticatedLayout>
  )
}