import { X } from 'lucide-react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CrearEmbarcador({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-md shadow-2xl overflow-hidden font-sans border border-gray-100">
        
        <div className="bg-[#00a8a8] py-3 px-6 flex items-center justify-between relative">
          <h2 className="text-white font-bold text-lg">Crear Embarcador</h2>
          <button 
            onClick={onClose} 
            className="text-white/80 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          <div className="mb-8">
            <label className="block text-sm font-bold text-gray-400 mb-2">Nombre del embarcador</label>
            <input 
              type="text" 
              className="w-full border border-gray-200 rounded-md px-4 py-2.5 outline-none focus:ring-1 focus:ring-[#00a8a8] shadow-sm text-gray-700" 
            />
          </div>

          <div className="flex justify-end pt-4">
            <button 
              onClick={onClose}
              className="bg-[#1ebba3] text-white px-8 py-2 rounded-md font-bold hover:bg-[#17a08b] transition-all shadow-md active:scale-95"
            >
              Crear
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}