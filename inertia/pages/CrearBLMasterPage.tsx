import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioCrearBLMaster from '../components/CrearBLMaster'

export default function CrearBLMasterPage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Crear BL Master" />
      <div className="animate-in fade-in duration-500">
        <FormularioCrearBLMaster />
      </div>
    </AuthenticatedLayout>
  )
}