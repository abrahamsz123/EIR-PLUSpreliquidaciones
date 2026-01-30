import { X, Ship, Plus } from 'lucide-react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalCrearBuque({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 font-sans">
        
        {/* Encabezado con Título Centrado e Icono */}
        <div className="bg-[#00a8a8] py-4 px-6 flex items-center justify-between relative">
          <div className="flex-1 flex justify-center items-center gap-2">
            <Ship className="text-white" size={20} />
            <h2 className="text-white font-bold text-lg uppercase tracking-wide">Crear Buque</h2>
          </div>
          <button 
            onClick={onClose} 
            className="absolute right-4 text-white/80 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-5">
          {/* Nombre del Buque */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Nombre del buque</label>
            <input 
              type="text" 
              placeholder="Ej: SKY LIGHT"
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-700" 
            />
          </div>

          {/* Tipo */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Tipo</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Seleccione el tipo...</option>
            </select>
          </div>

          {/* Naviera */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Naviera</label>
            <select className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-400 shadow-sm outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled selected>Seleccione la naviera...</option>
            </select>
          </div>

          {/* Referencia */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Referencia</label>
            <input 
              type="text" 
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-700" 
            />
          </div>
        </div>

        {/* Footer con botón Crear */}
        <div className="bg-gray-50 px-8 py-4 flex justify-end border-t border-gray-100">
          <button className="bg-[#48bb78] text-white px-8 py-2 rounded-md font-bold hover:bg-green-600 transition-all flex items-center gap-2 shadow-md uppercase text-sm">
            <Plus size={18} />
            Crear
          </button>
        </div>
      </div>
    </div>
  )
}