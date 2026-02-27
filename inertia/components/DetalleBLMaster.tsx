import { useState } from 'react'
import { Settings, FileText, Anchor, PencilLine, Plus, Home } from 'lucide-react'
import { Link } from '@inertiajs/react'
import CrearEquipo from './CrearEquipo'

export default function DetalleBLMaster({ blMaster }: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isModalEquipoOpen, setIsModalEquipoOpen] = useState(false)
  const [showEquiposCard, setShowEquiposCard] = useState(false)

  const labelStyle = "text-gray-500 font-bold text-xs uppercase tracking-tight mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] italic"

  return (
    <div className="font-sans relative">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        <div className="flex-[1.2] bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-[#1d63b8] py-2.5 px-6 flex justify-between items-center text-white relative">
            <div className="flex items-center gap-2">
              <FileText size={18} />
              <h2 className="font-bold text-sm tracking-wide uppercase">
                BL Master - <span className="uppercase">{blMaster?.codigoBl}</span>
              </h2>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`p-1 rounded-md transition-colors ${isMenuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <Settings size={18} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 animate-in fade-in zoom-in-95 duration-100 text-gray-700">
                  <Link href={`/dashboard/viaje/detalle/${blMaster?.viajeId}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                    <Anchor size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Ver viaje asociado</span>
                  </Link>
                  <button className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50">
                    <PencilLine size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Editar BL</span>
                  </button>
                  <button 
                    onClick={() => { setIsMenuOpen(false); setIsModalEquipoOpen(true); }}
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50"
                  >
                    <Plus size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear Equipo</span>
                  </button>
                  <Link 
                    href="/dashboard/viaje/detalle/blmaster/crearblhouse"
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50"
                    onClick={() => setIsMenuOpen(false)}
                  > 
                    <FileText size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear BL House</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 grid grid-cols-2 gap-x-12 gap-y-6 text-gray-700">
            <div><p className={labelStyle}>Fecha Atraque</p><p className={valueStyle}>{blMaster?.fechaAtraque || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Fecha Fin Operaciones</p><p className={valueStyle}>{blMaster?.fechaFinOperaciones || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Puerto Embarque</p><p className={valueStyle}>{blMaster?.puerto?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Puerto Descarga</p><p className={valueStyle}>{blMaster?.viaje?.puertoDescarga || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Embarcador</p><p className={valueStyle}>{blMaster?.embarcador?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Naviera</p><p className={valueStyle}>{blMaster?.viaje?.naviera?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Consignatario</p><p className={valueStyle}>{blMaster?.consignatario?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Referencia</p><p className={valueStyle}>{blMaster?.referencia || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Status</p><p className={valueStyle}>{blMaster?.status}</p></div>
            <div><p className={labelStyle}>Creador</p><p className={valueStyle}>{blMaster?.creador?.nombre || 'Abraham Santana'}</p></div>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6 self-start">
          {/* ... (La tabla de Equipos y BLs House se mantienen igual) ... */}
          {showEquiposCard && (
               <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-top-2 duration-500">
                 <div className="bg-[#1d63b8] py-2.5 px-6 flex items-center gap-2 text-white font-bold text-sm tracking-wide">
                   <Home size={18} />
                   <h2>EQUIPOS</h2>
                 </div>
                 <div className="p-4">
                   <p className="text-gray-500 text-[10px] text-center mb-4">* Los equipos sombreados en rojo deben asignarse a un BL House</p>
                   <table className="w-full text-left">
                     <thead>
                       <tr className="text-gray-400 text-[10px] font-bold uppercase tracking-wider border-b border-gray-50">
                         <th className="pb-3 px-2">Codigo de equipo</th>
                         <th className="pb-3 px-2">Tipo equipo</th>
                         <th className="pb-3 px-2">Facturado</th>
                         <th className="pb-3 px-2">Status</th>
                         <th className="pb-3 px-2 text-center">Anular</th>
                       </tr>
                     </thead>
                     <tbody>
                       <tr><td colSpan={5} className="py-10 text-center text-gray-200 text-xs italic font-medium">No hay equipos asociados</td></tr>
                     </tbody>
                   </table>
                 </div>
               </div>
          )}

          <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-[#1d63b8] py-2.5 px-6 flex items-center gap-2 text-white font-bold text-sm tracking-wide uppercase">
              <FileText size={18} />
              <h2>BLs House</h2>
            </div>
            <div className="p-4">
               <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-400 text-[10px] font-bold uppercase tracking-wider border-b border-gray-50">
                    <th className="pb-3 px-2 text-center">Cod BL</th>
                    <th className="pb-3 px-2 text-center">Naviera</th>
                    <th className="pb-3 px-2 text-center">Embarcador</th>
                    <th className="pb-3 px-2 text-center">Consignatario</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td colSpan={4} className="py-20 text-center text-gray-200 text-xs italic font-medium">Sin registros asociados</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <CrearEquipo 
        isOpen={isModalEquipoOpen} 
        onClose={() => setIsModalEquipoOpen(false)}
        onSuccess={() => setShowEquiposCard(true)}
      />
    </div>
  )
}