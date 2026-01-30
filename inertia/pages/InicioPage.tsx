import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'

export default function InicioPage() {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Inicio" />
      <div className="flex flex-col items-center justify-center h-full">
        <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 text-center max-w-2xl">
          <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"><img src="/logo.jpg" alt="Logo" className="h-10 w-auto opacity-50" /></div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Bienvenido al Panel de Control de EIR PLUS</h1>
          <p className="text-gray-500">Gestione la pre-liquidación de fletes y control de equipos centralizadamente.</p>
        </div>
      </div>
    </AuthenticatedLayout>
  )
}