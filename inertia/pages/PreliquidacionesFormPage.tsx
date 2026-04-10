// inertia/pages/PreliquidacionesFormPage.tsx

import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import ConfigurarPreliqui from '../components/PreliquidacionesForm'

// 1. Recibimos 'fechaHasta' del controlador backend aquí en las props
export default function PreliquidacionesFormPage({ house, equipos, tiposSeleccionados, gastosBl, fechaHasta }: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`Configurar Preliquidación - ${house.codigo_bl}`} />
      <div className="py-8 min-h-screen bg-gray-50/30">
        <ConfigurarPreliqui 
          house={house} 
          equipos={equipos} 
          tiposSeleccionados={tiposSeleccionados} 
          gastosBl={gastosBl} 
          // 2. ¡PASAMOS 'fechaHasta' AL COMPONENTE HIJO AQUÍ! (Esto era lo que faltaba)
          fechaHasta={fechaHasta}
        />
      </div>
    </AuthenticatedLayout>
  )
}