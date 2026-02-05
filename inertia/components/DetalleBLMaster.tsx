import { useState } from 'react'
import { Settings, FileText, Anchor, PencilLine, Plus } from 'lucide-react'
import { Link } from '@inertiajs/react'

export default function DetalleBLMaster() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const labelStyle = "text-gray-500 font-bold text-xs uppercase tracking-tight mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] italic text-gray-300"

  return (
    <div className="font-sans">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-[1.2] bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-[#1d63b8] py-2.5 px-6 flex justify-between items-center text-white relative">
            <div className="flex items-center gap-2">
              <FileText size={18} />
              <h2 className="font-bold text-sm tracking-wide uppercase">
                BL Master - <span className="uppercase">[Código BL]</span>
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
                  {/* Opción 1: Ver viaje asociado */}
                  <Link 
                    href="/dashboard/viaje/detalle"
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50"
                  >
                    <Anchor size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Ver viaje asociado</span>
                  </Link>

                  {/* Opción 2: Editar BL */}
                  <button className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50">
                    <PencilLine size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Editar BL</span>
                  </button>

                  {/* Opción 3: Crear Equipo */}
                  <button className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50">
                    <Plus size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear Equipo</span>
                  </button>

                  {/* Opción 4: Crear BL House */}
                  <button className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50">
                    <FileText size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear BL House</span>
                  </button>

                  {/* Opción 5: Ver objetos asociados */}
                  <button className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group">
                    <span className="ml-7 font-medium">Ver objetos asociados</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="p-8 grid grid-cols-2 gap-x-12 gap-y-6">
            <div>
              <p className={labelStyle}>Fecha Atraque</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Fecha Fin Operaciones</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Puerto Embarque</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Puerto Descarga</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Embarcador</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Naviera</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Consignatario</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Referencia</p>
              <p className={valueStyle}>[Vacío]</p>
            </div>
            <div>
              <p className={labelStyle}>Status</p>
              <p className={valueStyle}>Creado</p>
            </div>
            <div>
              <p className={labelStyle}>Creador</p>
              <p className={valueStyle}>Abraham Santana</p>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden self-start">
          <div className="bg-[#1d63b8] py-2.5 px-6 flex items-center gap-2 text-white uppercase font-bold text-sm tracking-wide">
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
                <tr>
                  <td colSpan={4} className="py-20 text-center text-gray-200 text-xs italic font-medium">
                    Sin registros asociados
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}