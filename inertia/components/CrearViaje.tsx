import { useState } from 'react'
import { Anchor, FileText, Plus } from 'lucide-react'
import { useForm } from '@inertiajs/react'
import ModalCrearBuque from './CrearBuque'

export default function CrearViaje({ navieras, puertos, buques }: any) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Extraemos 'errors' para capturar la respuesta del controlador
  const { data, setData, post, processing, errors } = useForm({
    puertoDescarga: '',
    codigoViaje: '',
    fechaAtraque: '',
    navieraId: '',
    buqueId: ''
  })

  const buquesFiltrados = buques?.filter(
    (b: any) => b.navieraId === parseInt(data.navieraId)
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/viajes')
  }

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3">
        <Anchor className="text-white" size={24} />
        <h2 className="text-white font-bold text-xl uppercase tracking-wide">Nuevo Viaje</h2>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Puerto Descarga</label>
            <select 
              value={data.puertoDescarga}
              onChange={e => setData('puertoDescarga', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Seleccione puerto...</option>
              {puertos?.map((p: any) => (
                <option key={p.valor} value={p.valor}>{p.etiqueta}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Codigo Viaje*</label>
            <div className="flex">
              <span className={`inline-flex items-center px-4 py-2.5 rounded-l-md border border-r-0 ${errors.codigoViaje ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-300 bg-gray-50 text-gray-600'} font-bold italic`}>V/</span>
              <input 
                type="text" 
                value={data.codigoViaje}
                onChange={e => setData('codigoViaje', e.target.value.toUpperCase())}
                placeholder="004E" 
                className={`flex-1 border ${errors.codigoViaje ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-r-md px-4 py-2.5 outline-none text-gray-700 focus:ring-2`} 
                required
              />
            </div>
            {/* MENSAJE DE ERROR DINÁMICO */}
            {errors.codigoViaje && (
              <p className="text-red-500 text-[10px] mt-1 font-bold italic">{errors.codigoViaje}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Fecha Atraque*</label>
            <input 
              type="date" 
              value={data.fechaAtraque}
              onChange={e => setData('fechaAtraque', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none" 
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Naviera*</label>
            <select 
              value={data.navieraId}
              onChange={e => setData('navieraId', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Seleccione naviera...</option>
              {navieras?.map((n: any) => (
                <option key={n.id} value={n.id}>{n.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Buque*</label>
            <div className="flex gap-3">
              <select 
                value={data.buqueId}
                onChange={e => setData('buqueId', e.target.value)}
                className="flex-1 border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Seleccione buque...</option>
                {buquesFiltrados?.map((b: any) => (
                  <option key={b.id} value={b.id}>{b.nombre}</option>
                ))}
              </select>
              
              <button type="button" onClick={() => setIsModalOpen(true)} className="bg-[#48bb78] text-white px-5 py-2.5 rounded-md font-bold hover:bg-green-600 flex items-center text-sm">
                <Plus size={18} className="mr-2" /> Crear Buque
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-center pb-8 mt-4">
          <button 
            type="submit" 
            disabled={processing}
            className="bg-[#1d63b8] text-white px-14 py-3 rounded-md font-bold hover:bg-blue-700 shadow-lg flex items-center gap-3 text-lg disabled:opacity-50"
          >
            <FileText size={22} /> {processing ? 'Guardando...' : 'Crear Viaje'}
          </button>
        </div>
      </form>

      <ModalCrearBuque isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} navieras={navieras} preSelectedNavieraId={data.navieraId} />
    </div>
  )
}