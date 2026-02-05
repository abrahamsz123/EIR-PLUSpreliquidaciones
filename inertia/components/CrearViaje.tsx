import { useState } from 'react'
import { Anchor, FileText, Plus } from 'lucide-react'
import { Link } from '@inertiajs/react'
import ModalCrearBuque from './CrearBuque'

export default function CrearViaje() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3">
        <Anchor className="text-white" size={24} />
        <h2 className="text-white font-bold text-xl uppercase tracking-wide">Nuevo Viaje</h2>
      </div>

      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Puerto Descarga</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-500 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Seleccione puerto...</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">
              Codigo Viaje<span className="text-red-500 ml-1">*</span>
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-4 py-2.5 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-600 font-bold italic">V/</span>
              <input type="text" placeholder="004E" className="flex-1 border border-gray-300 rounded-r-md px-4 py-2.5 outline-none shadow-sm text-gray-700 focus:ring-2 focus:ring-blue-500" />
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-normal italic">Solo debe escribir el código numérico o alfanumérico</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">
              Fecha Atraque<span className="text-red-500 ml-1">*</span>
            </label>
            <input type="date" className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white shadow-sm text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">
              Naviera<span className="text-red-500 ml-1">*</span>
            </label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Seleccione naviera...</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">
              Buque<span className="text-red-500 ml-1">*</span>
            </label>
            <div className="flex gap-3">
              <select className="flex-1 border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
                <option value="" disabled selected>Seleccione buque...</option>
              </select>
              
              <button 
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="bg-[#48bb78] text-white px-5 py-2.5 rounded-md font-bold hover:bg-green-600 transition-all flex items-center whitespace-nowrap shadow-sm text-sm"
              >
                <Plus size={18} className="mr-2" /> Crear Buque
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center pb-8 mt-4">
        <Link 
          href="/dashboard/viaje/detalle" 
          className="bg-[#1d63b8] text-white px-14 py-3 rounded-md font-bold hover:bg-blue-700 transition-all shadow-lg flex items-center gap-3 text-lg"
        >
          <FileText size={22} /> 
          Crear Viaje
        </Link>
      </div>

      <ModalCrearBuque 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  )
}