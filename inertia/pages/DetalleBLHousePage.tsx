import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleBLHouse from '../components/DetalleBLHouse'

// AGREGAMOS 'contratosCompatibles' en la entrada
export default function DetalleBLHousePage({ blHouse, equiposDisponibles, equiposAsignados, contratosCompatibles }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Detalle BL House ${blHouse.codigoBl}`} />
      
      <div className="animate-in fade-in duration-500 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          <div className="flex-[1.2] w-full">
            {/* IMPORTANTE: PASAR 'contratosCompatibles' al componente hijo */}
            <DetalleBLHouse 
              blHouse={blHouse} 
              equiposDisponibles={equiposDisponibles} 
              equiposAsignados={equiposAsignados} 
              contratosCompatibles={contratosCompatibles} 
            />
          </div>

          <div className="flex-1">
            {/* Espacio derecho */}
          </div>
          
        </div>
      </div>
    </AuthenticatedLayout>
  )
}