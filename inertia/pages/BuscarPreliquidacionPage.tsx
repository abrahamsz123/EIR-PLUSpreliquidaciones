import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import BuscarPreliquidacion from '../components/BuscarPreliquidacion'
import { Head } from '@inertiajs/react'

export default function BuscarPreliquidacionPage(props: any) {
  return (
    <AuthenticatedLayout>
      <Head title="Historial de Preliquidaciones" />
      <BuscarPreliquidacion {...props} />
    </AuthenticatedLayout>
  )
}