import { useState } from 'react'
import { Search, FileText } from 'lucide-react'
import { Link } from '@inertiajs/react'

export default function BusquedaViaje({ navieras, buques, viajes }: any) {
  // Estados para manejar los filtros y la selección
  const [selectedNaviera, setSelectedNaviera] = useState('')
  const [selectedBuque, setSelectedBuque] = useState('')
  const [selectedViajeId, setSelectedViajeId] = useState('')

  // --- LÓGICA DE FILTRADO ---
  // Filtramos la lista de viajes basándonos en la naviera y buque seleccionados
  const viajesFiltrados = viajes?.filter((v: any) => {
    const cumpleNaviera = selectedNaviera ? v.navieraId === parseInt(selectedNaviera) : true
    const cumpleBuque = selectedBuque ? v.buqueId === parseInt(selectedBuque) : true
    return cumpleNaviera && cumpleBuque
  })

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3">
        <Search className="text-white" size={24} />
        <h2 className="text-white font-bold text-xl uppercase tracking-wide">Búsqueda de Viaje</h2>
      </div>

      <div className="p-8 space-y-8">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">Búsqueda por viaje</label>
            <select 
              value={selectedViajeId}
              onChange={(e) => setSelectedViajeId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione un viaje...</option>
              {/* Mapeamos la lista filtrada */}
              {viajesFiltrados?.map((v: any) => (
                <option key={v.id} value={v.id}>{v.referencia}</option>
              ))}
            </select>
          </div>
          
          {/* El botón "Ir al Viaje" ahora es dinámico según el ID seleccionado */}
          <Link 
            href={selectedViajeId ? `/dashboard/viaje/detalle/${selectedViajeId}` : '#'} 
            className={`bg-[#1d63b8] text-white px-6 py-2.5 rounded-md font-bold transition-colors flex items-center gap-2 shadow-sm ${!selectedViajeId && 'opacity-50 cursor-not-allowed hover:bg-[#1d63b8]'}`}
          >
            <Search size={18} />
            Ir al Viaje
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-8 pt-4">
          {/* Filtro por Naviera */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Búsqueda por Naviera</label>
            <select 
              value={selectedNaviera}
              onChange={(e) => {
                setSelectedNaviera(e.target.value)
                setSelectedViajeId('') // Reset viaje al cambiar filtro
              }}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas las Navieras</option>
              {navieras?.map((n: any) => (
                <option key={n.id} value={n.id}>{n.nombre}</option>
              ))}
            </select>
          </div>

          {/* Filtro por Buque */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Búsqueda por Buque</label>
            <select 
              value={selectedBuque}
              onChange={(e) => {
                setSelectedBuque(e.target.value)
                setSelectedViajeId('') // Reset viaje al cambiar filtro
              }}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los Buques</option>
              {buques?.map((b: any) => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex justify-center pb-8 mt-4">
         <Link href="/dashboard/viaje/crear" className="bg-[#48bb78] text-white px-10 py-2.5 rounded-md font-bold hover:bg-green-600 transition-all shadow-md flex items-center gap-2">
            <FileText size={18} />
            Crear Viaje
         </Link>
      </div>
    </div>
  )
}