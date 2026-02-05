import { Search, FileText } from 'lucide-react'
import { Link } from '@inertiajs/react'

export default function BusquedaViaje() {
  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3">
        <Search className="text-white" size={24} />
        <h2 className="text-white font-bold text-xl uppercase tracking-wide">Busqueda de Viaje</h2>
      </div>

      <div className="p-8 space-y-8">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">Busqueda por viaje</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-500 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Seleccione un viaje...</option>
            </select>
          </div>
          <Link 
            href="/dashboard/viaje/detalle" 
            className="bg-[#1d63b8] text-white px-6 py-2.5 rounded-md font-bold hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Search size={18} />
            Ir al Viaje
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-8 pt-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Busqueda por Naviera</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Nombre de la Naviera</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Busqueda por Buque</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Nombre del Buque</option>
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