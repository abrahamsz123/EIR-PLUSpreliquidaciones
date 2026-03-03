import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioEditarBLHouse from '../components/EditarBLhouse'

export default function EditarBLHousePage({ blHouse, entidades }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Editar BL House ${blHouse.codigoBl}`} />
      <div className="animate-in fade-in duration-500 py-6">
        <FormularioEditarBLHouse blHouse={blHouse} entidades={entidades} />
      </div>
    </AuthenticatedLayout>
  )
}