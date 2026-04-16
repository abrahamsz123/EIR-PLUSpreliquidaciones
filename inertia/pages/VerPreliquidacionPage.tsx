import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import VerPreliquidacion from '../components/VerPreliquidacion'
import { Head } from '@inertiajs/react'

export default function VerPreliquidacionPage(props: any) {
  return (
    <AuthenticatedLayout>
      <Head title={`Preliquidación #${props.numeroControl}`} />
      <VerPreliquidacion {...props} />
    </AuthenticatedLayout>
  )
}