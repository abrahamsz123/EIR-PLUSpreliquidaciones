import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleBLMaster from '../components/DetalleBLMaster'

export default function DetalleBLMasterPage({ blMaster }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - BL ${blMaster?.codigoBl || 'Detalle'}`} />
      <div className="animate-in fade-in slide-in-from-top-2 duration-500">
        {/* Pasamos los datos al componente hijo */}
        <DetalleBLMaster blMaster={blMaster} />
      </div>
    </AuthenticatedLayout>
  )
}