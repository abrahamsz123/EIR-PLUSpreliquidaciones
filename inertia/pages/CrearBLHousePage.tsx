import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioCrearBLHouse from '../components/CrearBLHouse'

// Recibimos blMaster y entidades del controlador
export default function CrearBLHousePage({ blMaster, entidades }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - BL House para ${blMaster?.codigoBl}`} />
      <div className="animate-in fade-in duration-500">
        <FormularioCrearBLHouse blMaster={blMaster} entidades={entidades} />
      </div>
    </AuthenticatedLayout>
  )
}