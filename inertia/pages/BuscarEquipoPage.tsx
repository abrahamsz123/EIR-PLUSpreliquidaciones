import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import BuscarEquipo from '../components/BuscarEquipo'

export default function BuscarEquipoPage({ equipos, listaCodigos }: any) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Búsqueda de Equipos" />
      <div className="py-6">
        <BuscarEquipo equipos={equipos} listaCodigos={listaCodigos} />
      </div>
    </AuthenticatedLayout>
  )
}