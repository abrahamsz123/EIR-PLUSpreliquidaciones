import { useState } from 'react'
import { UserPlus, ArrowLeft, Save } from 'lucide-react'
import { Link } from '@inertiajs/react'
import ModalCrearEmbarcador from './CrearEmbarcador'

export default function CrearBLMaster() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2"
  const inputStyle = "w-full border border-gray-300 rounded-md px-4 py-2 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
  const selectStyle = "w-full border border-gray-300 rounded-md px-4 py-2 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-400"

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-3 px-6 flex items-center justify-center text-white font-bold text-lg">
        <h2>Nuevo BL Master</h2>
      </div>

      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <label className={labelStyle}>Codigo BL *</label>
            <input type="text" placeholder="Ej: HLCUME3250978688" className={inputStyle} />
          </div>
          <div>
            <label className={labelStyle}>Embarcador *</label>
            <div className="flex gap-3">
              <select className={selectStyle}><option value="" disabled selected>Seleccione embarcador...</option></select>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-[#48bb78] text-white px-4 py-2 rounded-md font-bold hover:bg-green-600 transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-sm"
              >
                <UserPlus size={18} /> Crear Embarcador
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className={labelStyle}>Puerto Embarque *</label>
            <select className={selectStyle}><option value="" disabled selected>Seleccione puerto...</option></select>
          </div>
          <div>
            <label className={labelStyle}>Consignatario*</label>
            <select className={selectStyle}><option value="" disabled selected>Seleccione consignatario...</option></select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className={labelStyle}>Fecha de Atraque*</label>
            <input type="date" className={inputStyle} />
          </div>
          <div>
            <label className={labelStyle}>Fecha Fin de Operaciones*</label>
            <input type="date" className={inputStyle} />
          </div>
        </div>

        <div>
          <label className={labelStyle}>Referencias*</label>
          <input type="text" className={inputStyle} />
        </div>
      </div>

      <div className="p-8 pt-0 flex justify-between items-center px-24">
        <Link 
            href="/dashboard/viaje/detalle" 
            className="bg-[#1d63b8] text-white px-10 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2"
        >
            <ArrowLeft size={18} /> Volver al viaje
        </Link>

        <Link 
            href="/dashboard/viaje/detalle/blmaster" 
            className="bg-[#1d63b8] text-white px-12 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2"
        >
            <Save size={18} /> Crear BL
        </Link>
      </div>

      <ModalCrearEmbarcador isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}