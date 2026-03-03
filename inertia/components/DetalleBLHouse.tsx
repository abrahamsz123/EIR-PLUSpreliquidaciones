import { useState } from 'react'
import { FileText, Settings, Anchor, PencilLine, Plus, Book } from 'lucide-react'
import { Link } from '@inertiajs/react'
import AsignarEquiposModal from './AsignarEquipos' 

// RECIBIMOS las dos listas como props
export default function DetalleBLHouse({ blHouse, equiposDisponibles, equiposAsignados }: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAsignarModalOpen, setIsAsignarModalOpen] = useState(false)

  const labelStyle = "text-gray-500 font-bold text-[10px] uppercase tracking-widest mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] uppercase"

  return (
    <>
      <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700 font-sans relative">
        <div className="bg-[#5192ca] py-2.5 px-6 flex justify-between items-center text-white relative">
          <div className="flex items-center gap-2">
            <FileText size={18} />
            <h1 className="font-bold text-sm uppercase tracking-wide">BL House - {blHouse.codigoBl}</h1>
          </div>

          <div className="relative">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`p-1 rounded-md transition-colors ${isMenuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}>
              <Settings size={18} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 text-gray-700">
                <Link href={`/dashboard/viaje/detalle/${blHouse.master?.viajeId}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <Anchor size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Ver viaje asociado</span>
                </Link>
                <Link href={`/dashboard/bl-master/detalle/${blHouse.blMasterId}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <Book size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Ver BL Master asociado</span>
                </Link>
                <Link href={`/dashboard/bl-house/editar/${blHouse.id}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <PencilLine size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Editar BL</span>
                </Link>
                <button onClick={() => { setIsMenuOpen(false); setIsAsignarModalOpen(true); }} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group">
                  <Plus size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Asignar Equipos</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-8 grid grid-cols-2 gap-x-12 gap-y-6">
          <div><p className={labelStyle}>Fecha Atraque</p><p className={valueStyle}>{blHouse.fechaAtraque}</p></div>
          <div><p className={labelStyle}>Fecha Fin Operaciones</p><p className={valueStyle}>{blHouse.fechaFinOperaciones}</p></div>
          <div><p className={labelStyle}>Puerto Embarque</p><p className={valueStyle}>{blHouse.puerto?.nombre}</p></div>
          <div><p className={labelStyle}>Puerto Descarga</p><p className={valueStyle}>{blHouse.master?.viaje?.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO - VEPBL' : 'LA GUAIRA - VELGU'}</p></div>
          <div><p className={labelStyle}>Embarcador</p><p className={valueStyle}>{blHouse.embarcador?.nombre}</p></div>
          <div><p className={labelStyle}>Naviera</p><p className={valueStyle}>{blHouse.master?.viaje?.naviera?.nombre}</p></div>
          <div><p className={labelStyle}>Consignatario</p><p className={valueStyle}>{blHouse.consignatario?.nombre}</p></div>
          <div><p className={labelStyle}>Referencia</p><p className={valueStyle}>{blHouse.referencia || '[Vacío]'}</p></div>
          <div><p className={labelStyle}>Status</p><p className="text-blue-600 font-bold text-sm uppercase">{blHouse.status}</p></div>
          <div><p className={labelStyle}>Creador</p><p className={valueStyle}>{blHouse.creador?.nombre}</p></div>
          <div className="col-span-2 pt-4 border-t border-gray-50">
            <p className={labelStyle}>Consolidador (NVOCC)</p>
            <p className="text-gray-600 font-medium text-sm uppercase mt-1">DHL GLOBAL FORWARDING DE VENEZUELA, C.A.</p>
          </div>
        </div>
      </div>

      {/* CORRECCIÓN: Pasamos los nombres de props exactos que espera el modal */}
      <AsignarEquiposModal 
        isOpen={isAsignarModalOpen} 
        onClose={() => setIsAsignarModalOpen(false)} 
        blHouseId={blHouse.id}
        equiposDisponibles={equiposDisponibles} 
        equiposAsignados={equiposAsignados}
      />
    </>
  )
}