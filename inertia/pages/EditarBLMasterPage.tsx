import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioEditarBLMaster from '../components/EditarBLMaster'

export default function EditarBLMasterPage({ blMaster, viaje, puertos, entidades }: any) { 
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Editar BL Master (${blMaster.codigoBl})`} />
      <div className="animate-in fade-in duration-500">
        <FormularioEditarBLMaster 
          blMaster={blMaster} 
          viaje={viaje} 
          puertos={puertos} 
          entidades={entidades} 
        />
      </div>
    </AuthenticatedLayout>
  )
}