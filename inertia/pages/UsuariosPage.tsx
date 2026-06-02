import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout' // Verifica que esta ruta sea correcta
import Usuarios from '../components/Usuarios' // Verifica que esta ruta sea correcta

export default function UsuariosPage({ usuarios }: any) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Gestión de Usuarios" />
      
      <div className="animate-in fade-in zoom-in-95 duration-500">
        {/* Pasamos los usuarios al componente hijo */}
        <Usuarios usuarios={usuarios} />
      </div>
      
    </AuthenticatedLayout>
  )
}