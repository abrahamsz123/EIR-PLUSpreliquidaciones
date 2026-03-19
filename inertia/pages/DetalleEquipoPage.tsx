import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleEquipo from '../components/DetalleEquipo'

export default function DetalleEquipoPage({ equipo }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Detalle Equipo ${equipo.codigoEquipo}`} />
      <div className="animate-in fade-in duration-500 py-6 flex justify-center">
        <DetalleEquipo equipo={equipo} />
      </div>
    </AuthenticatedLayout>
  )
}