import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleBLMaster from '../components/DetalleBLMaster'

export default function DetalleBLMasterPage({ blMaster, tipoEquipos }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - BL ${blMaster?.codigoBl}`} />
      <div className="animate-in fade-in slide-in-from-top-2 duration-500">
        {/* Pasamos tipoEquipos al componente hijo */}
        <DetalleBLMaster blMaster={blMaster} tipoEquipos={tipoEquipos} />
      </div>
    </AuthenticatedLayout>
  )
}