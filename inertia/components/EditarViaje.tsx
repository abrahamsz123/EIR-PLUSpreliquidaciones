import { useState } from 'react'
import { Anchor, Save, Plus, ArrowLeft } from 'lucide-react'
import { useForm, Link } from '@inertiajs/react'
import ModalCrearBuque from './CrearBuque'

export default function EditarViaje({ viaje, navieras, puertos, buques }: any) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // Inicializamos con los nombres de propiedad correctos (camelCase)
  const { data, setData, patch, processing, errors } = useForm({
    puertoDescarga: viaje.puertoDescarga,
    // Limpiamos el "V/" para la edición
    codigoViaje: viaje.codigo ? viaje.codigo.replace('V/', '') : '', 
    fechaAtraque: viaje.fechaAtraque,
    navieraId: String(viaje.navieraId), // Forzamos a string para el select
    buqueId: String(viaje.buqueId)
  })

  // Filtramos buques por la naviera seleccionada
  const buquesFiltrados = buques?.filter(
    (b: any) => String(b.navieraId) === String(data.navieraId)
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    patch(`/dashboard/viajes/${viaje.id}`)
  }

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg border border-gray-200 font-sans overflow-hidden">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
            <Anchor size={24} />
            <h2 className="font-bold text-xl uppercase tracking-wider text-white">Editar Viaje {viaje.codigo}</h2>
        </div>
        <Link href={`/dashboard/viaje/detalle/${viaje.id}`} className="hover:bg-white/10 p-2 rounded-full transition-colors text-white">
            <ArrowLeft size={20} />
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase text-xs">Puerto Descarga</label>
            <select 
              value={data.puertoDescarga}
              onChange={e => setData('puertoDescarga', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              {puertos?.map((p: any) => (
                <option key={p.valor} value={p.valor}>{p.etiqueta}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase text-xs">Codigo Viaje*</label>
            <div className="flex">
              <span className={`inline-flex items-center px-4 py-2.5 rounded-l-md border border-r-0 ${errors.codigoViaje ? 'border-red-500 bg-red-50 text-red-600' : 'border-gray-300 bg-gray-50 text-gray-600'} font-bold italic`}>V/</span>
              <input 
                type="text" 
                value={data.codigoViaje}
                onChange={e => setData('codigoViaje', e.target.value.toUpperCase())}
                className={`flex-1 border ${errors.codigoViaje ? 'border-red-500' : 'border-gray-300'} rounded-r-md px-4 py-2.5 outline-none text-gray-700 focus:ring-2 focus:ring-blue-500`} 
                required
              />
            </div>
            {errors.codigoViaje && <p className="text-red-500 text-[10px] mt-1 font-bold">{errors.codigoViaje}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase text-xs">Fecha Atraque*</label>
            <input 
              type="date" 
              value={data.fechaAtraque}
              onChange={e => setData('fechaAtraque', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-700" 
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase text-xs">Naviera*</label>
            <select 
              value={data.navieraId}
              onChange={e => {
                setData('navieraId', e.target.value)
                setData('buqueId', '') // Reset buque al cambiar naviera
              }}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              required
            >
              <option value="">Seleccione naviera...</option>
              {navieras?.map((n: any) => (
                <option key={n.id} value={String(n.id)}>{n.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase text-xs">Buque*</label>
            <div className="flex gap-3">
              <select 
                value={data.buqueId}
                onChange={e => setData('buqueId', e.target.value)}
                className="flex-1 border border-gray-300 rounded-md px-4 py-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                required
              >
                <option value="">Seleccione buque...</option>
                {buquesFiltrados?.map((b: any) => (
                  <option key={b.id} value={String(b.id)}>{b.nombre}</option>
                ))}
              </select>
              <button type="button" onClick={() => setIsModalOpen(true)} className="bg-[#48bb78] text-white px-4 py-2 rounded-md font-bold hover:bg-green-600 flex items-center text-xs shadow-sm">
                <Plus size={16} className="mr-1" /> Buque
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-4 pb-4">
          <button 
            type="submit" 
            disabled={processing}
            className="bg-[#1d63b8] text-white px-12 py-3 rounded-md font-bold hover:bg-blue-700 shadow-lg flex items-center gap-3 disabled:opacity-50 transition-all"
          >
            <Save size={20} /> {processing ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>

      <ModalCrearBuque 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        navieras={navieras} 
        preSelectedNavieraId={data.navieraId} 
      />
    </div>
  )
}