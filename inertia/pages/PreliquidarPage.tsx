import { Head } from '@inertiajs/react'
import AuthenticatedLayout from '../layouts/AuthenticatedLayout'
import Preliquidar from '../components/Preliquidar'

export default function PreliquidarPage({ navieras }: any) {
  return (
    <AuthenticatedLayout>
      <Head title="EIR PLUS - Preliquidar" />
      
      <div className="py-6 min-h-[calc(100vh-100px)]">
        <Preliquidar navieras={navieras} />
      </div>
      
    </AuthenticatedLayout>
  )
}