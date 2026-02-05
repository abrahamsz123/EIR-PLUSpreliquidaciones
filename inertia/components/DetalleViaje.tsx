import { useState } from 'react'
import { Settings, FileText, PencilLine } from 'lucide-react'
import { Link } from '@inertiajs/react' 

export default function DetalleViaje() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className="flex flex-col lg:flex-row gap-6 font-sans">
      <div className="flex-1 bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <div className="bg-[#1d63b8] py-3 px-6 flex justify-between items-center text-white relative">
          <h2 className="font-bold text-lg uppercase tracking-wider">Viaje - [Puerto] [Código]</h2>
          
          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1 rounded-md hover:bg-white/20 transition-colors"
            >
              <Settings size={22} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`} />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 animate-in fade-in zoom-in-95 duration-100 text-gray-700">
                {/* Opción 1: Editar Viaje */}
                <button 
                  className="w-full flex items-center px-4 py-3 text-sm hover:bg-gray-50 transition-colors group"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <PencilLine size={18} className="mr-3 text-gray-500 group-hover:text-[#1d63b8]" />
                  <span className="font-medium group-hover:text-[#1d63b8]">Editar Viaje</span>
                </button>

                <div className="border-t border-gray-100 my-1"></div>

                {/* Opción 2: Crear BL Master */}
                <Link 
                  href="/dashboard/viaje/detalle/crearblmaster"
                  className="w-full flex items-center px-4 py-3 text-sm hover:bg-gray-50 transition-colors group"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <FileText size={18} className="mr-3 text-gray-500 group-hover:text-[#1d63b8]" />
                  <span className="font-medium group-hover:text-[#1d63b8]">Crear BL Master</span>
                </Link>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-6 grid grid-cols-3 gap-y-8 text-sm">
          <div><p className="font-bold text-gray-400 mb-1">Puerto de descarga</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Naviera</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Buque</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Fecha de Atraque</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Status</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Creador</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div className="col-span-2"><p className="font-bold text-gray-400 mb-1">Referencia</p><p className="italic text-gray-300">[Vacío]</p></div>
          <div><p className="font-bold text-gray-400 mb-1">Equipos</p><p className="text-gray-800 font-bold">0</p></div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <div className="bg-[#1d63b8] py-3 px-6 text-center text-white">
          <h2 className="font-bold text-lg uppercase tracking-wider">BLs Master</h2>
        </div>
        <div className="p-4">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-400 font-bold text-xs border-b border-gray-100 uppercase">
                <th className="py-3 px-2">Cod BL</th>
                <th className="py-3 px-2">Naviera</th>
                <th className="py-3 px-2">Embarcador</th>
                <th className="py-3 px-2">Consignatario</th>
              </tr>
            </thead>
            <tbody>
              <tr><td colSpan={4} className="py-10 text-center text-gray-300 italic">No hay BLs Master registrados</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}