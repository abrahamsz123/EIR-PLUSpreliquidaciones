import { X, AlertTriangle } from 'lucide-react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export default function ConfirmationModal({ isOpen, onClose, onConfirm, title, message }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Cabecera Amarilla de Advertencia */}
        <div className="bg-yellow-500 py-3 px-6 flex items-center gap-3 text-white">
          <AlertTriangle size={24} strokeWidth={2.5} />
          <h2 className="font-bold text-lg uppercase tracking-tight">{title}</h2>
          <button onClick={onClose} className="ml-auto text-white/80 hover:text-white transition-all"><X size={20} /></button>
        </div>

        {/* Cuerpo del Mensaje */}
        <div className="p-6 text-center">
          <p className="text-gray-700 text-sm font-semibold leading-relaxed">
            {message}
          </p>
        </div>

        {/* Botones de Acción */}
        <div className="px-6 py-4 flex justify-between gap-3 border-t border-gray-50 bg-gray-50/50">
          <button 
            onClick={onClose} 
            className="flex-1 bg-white text-gray-700 py-2.5 rounded-md font-bold hover:bg-gray-100 transition-all border border-gray-200 text-sm active:scale-95"
          >
            No, Cancelar
          </button>
          <button 
            onClick={() => { onConfirm(); onClose(); }} 
            className="flex-1 bg-red-600 text-white py-2.5 rounded-md font-bold hover:bg-red-700 transition-all shadow-md text-sm uppercase active:scale-95"
          >
            Sí, Borrar
          </button>
        </div>
      </div>
    </div>
  )
}