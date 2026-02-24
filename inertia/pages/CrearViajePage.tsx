import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import CrearViaje from '../components/CrearViaje'

// 1. Agregamos 'buques' a las props que recibe la página
export default function CrearViajePage({ navieras, puertos, buques }: any) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Nuevo Viaje" />
      
      <div className="animate-in fade-in duration-500">
        {/* 2. PASAMOS 'buques' al componente hijo para que pueda filtrar */}
        <CrearViaje navieras={navieras} puertos={puertos} buques={buques} />
      </div>
      
    </AuthenticatedLayout>
  )
}