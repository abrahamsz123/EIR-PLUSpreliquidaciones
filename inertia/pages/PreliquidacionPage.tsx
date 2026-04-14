import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import Preliquidacion from '../components/Preliquidacion'

export default function PreliquidacionPage(props: any) {
  return (
    <AuthenticatedLayout>
      <Head title="Previsualización de Preliquidación" />
      <div className="py-10 min-h-screen bg-gray-50/30">
        <Preliquidacion {...props} />
      </div>
    </AuthenticatedLayout>
  )
}