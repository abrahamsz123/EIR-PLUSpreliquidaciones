import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import FormularioCrearBLMaster from '../components/CrearBLMaster'

export default function CrearBLMasterPage({ viaje, puertos, entidades }: any) { 
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Crear BL Master (${viaje.codigo})`} />
      <div className="animate-in fade-in duration-500">
        {/* Transferimos las nuevas colecciones al componente */}
        <FormularioCrearBLMaster viaje={viaje} puertos={puertos} entidades={entidades} />
      </div>
    </AuthenticatedLayout>
  )
}