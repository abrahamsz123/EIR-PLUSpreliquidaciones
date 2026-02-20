import { useState } from 'react'
import { FileText, Plus, Undo2 } from 'lucide-react'
import { Link } from '@inertiajs/react'
// Importamos los dos modales
import ModalCrearEmbarcador from './CrearEmbarcador'
import ModalCrearConsignatario from './CrearConsignatario' 

export default function CrearBLHouse() {
  // Estados independientes para cada modal
  const [isEmbarcadorModalOpen, setIsEmbarcadorModalOpen] = useState(false)
  const [isConsignatarioModalOpen, setIsConsignatarioModalOpen] = useState(false) // <-- Nuevo estado

  const labelStyle = "block text-sm font-bold text-gray-700 mb-2"
  const inputStyle = "w-full border border-gray-200 rounded-md px-4 py-2 bg-white shadow-sm outline-none focus:ring-1 focus:ring-[#1d63b8] text-gray-700"
  const selectStyle = "w-full border border-gray-200 rounded-md px-4 py-2 bg-white shadow-sm outline-none focus:ring-1 focus:ring-[#1d63b8] text-gray-400"
  const disabledStyle = "w-full border border-gray-200 rounded-md px-4 py-2 bg-gray-100 shadow-sm text-gray-500 cursor-not-allowed"

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      {/* Encabezado centrado */}
      <div className="bg-[#00a8a8] py-2.5 px-6 flex items-center justify-center text-white font-bold text-sm uppercase gap-2">
        <FileText size={18} />
        <h2>Nuevo BL House</h2>
      </div>

      <div className="p-8 space-y-6">
        {/* Fila 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div><label className={labelStyle}>Codigo BL*</label><input type="text" className={inputStyle} /></div>
          <div>
            <label className={labelStyle}>Embarcador*</label>
            <div className="flex gap-4">
              <select className={selectStyle}><option value="" disabled selected>Seleccione el Embarcador</option></select>
              <button 
                onClick={() => setIsEmbarcadorModalOpen(true)} // Abre modal embarcador
                className="bg-[#1ebba3] text-white px-4 py-2 rounded-md font-bold hover:bg-[#17a08b] transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-xs"
              >
                <Plus size={16} /> Crear Embarcador
              </button>
            </div>
          </div>
        </div>

        {/* Fila 2: Consignatario conectado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div><label className={labelStyle}>Puerto Embarque*</label><input type="text" value="VERACRUZ - MXVER" className={disabledStyle} readOnly /></div>
          <div>
            <label className={labelStyle}>Consignatario*</label>
            <div className="flex gap-4">
              <select className={selectStyle}><option value="" disabled selected>Seleccione el Consignatario</option></select>
              {/* Botón conectado al nuevo modal */}
              <button 
                onClick={() => setIsConsignatarioModalOpen(true)} // <-- Abre modal consignatario
                className="bg-[#1ebba3] text-white px-4 py-2 rounded-md font-bold hover:bg-[#17a08b] transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-xs"
              >
                <Plus size={16} /> Crear consignatario
              </button>
            </div>
          </div>
        </div>

        {/* Resto del formulario (Fechas, Referencia, Botones inferiores) sin cambios... */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div><label className={labelStyle}>Fecha de Atraque*</label><input type="date" className={inputStyle} /></div>
          <div><label className={labelStyle}>Fecha Fin de Operaciones*</label><input type="date" className={inputStyle} /></div>
        </div>
        <div><label className={labelStyle}>Referencia</label><input type="text" className={inputStyle} /></div>
        <div className="flex justify-center items-center gap-64 pt-6">
          <Link href="/dashboard/viaje/detalle/blmaster" className="bg-[#1d63b8] text-white px-8 py-2.5 rounded-md font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2"><Undo2 size={18} /> Volver al BL Master</Link>
          <button className="bg-[#1d63b8] text-white px-10 py-2.5 rounded-md font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2"><FileText size={18} /> Crear BL</button>
        </div>
      </div>

      {/* Renderizado de ambos modales */}
      <ModalCrearEmbarcador isOpen={isEmbarcadorModalOpen} onClose={() => setIsEmbarcadorModalOpen(false)} />
      <ModalCrearConsignatario isOpen={isConsignatarioModalOpen} onClose={() => setIsConsignatarioModalOpen(false)} />
    </div>
  )
}