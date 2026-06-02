import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import Contratos from '../components/Contratos'

interface ContratosPageProps {
  contratos: any[]
  navieras: any[]
  consolidadores: any[]
  tipoEquipos: any[]
}

export default function ContratosPage({ contratos, navieras, consolidadores, tipoEquipos }: ContratosPageProps) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Maestro de Contratos" />
      
      <div className="animate-in fade-in zoom-in-95 duration-500">
        <Contratos 
          contratos={contratos} 
          navieras={navieras} 
          consolidadores={consolidadores} 
          tipoEquipos={tipoEquipos} 
        />
      </div>
    </AuthenticatedLayout>
  )
}