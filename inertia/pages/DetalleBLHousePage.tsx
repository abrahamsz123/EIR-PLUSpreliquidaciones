import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import DetalleBLHouse from '../components/DetalleBLHouse'

// AGREGAMOS 'equiposAsignados' en la entrada
export default function DetalleBLHousePage({ blHouse, equiposDisponibles, equiposAsignados }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`EIR PLUS - Detalle BL House ${blHouse.codigoBl}`} />
      
      <div className="animate-in fade-in duration-500 py-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          <div className="flex-[1.2] w-full">
            {/* PASAMOS ambas listas al componente hijo */}
            <DetalleBLHouse 
              blHouse={blHouse} 
              equiposDisponibles={equiposDisponibles} 
              equiposAsignados={equiposAsignados} 
            />
          </div>

          <div className="flex-1">
            {/* Espacio para el contenido derecho */}
          </div>
          
        </div>
      </div>
    </AuthenticatedLayout>
  )
}