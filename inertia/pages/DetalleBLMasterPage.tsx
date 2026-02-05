import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleBLMaster from '../components/DetalleBLMaster'

export default function DetalleBLMasterPage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Detalle BL Master" />
      <div className="animate-in fade-in slide-in-from-top-2 duration-500">
        <DetalleBLMaster />
      </div>
    </AuthenticatedLayout>
  )
}