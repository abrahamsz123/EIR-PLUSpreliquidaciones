import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import EditarViaje from '../components/EditarViaje'

export default function EditarViajePage({ viaje, navieras, buques, puertos }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`Editar Viaje - ${viaje.codigo}`} />
      <div className="animate-in fade-in duration-500">
        <EditarViaje viaje={viaje} navieras={navieras} buques={buques} puertos={puertos} />
      </div>
    </AuthenticatedLayout>
  )
}