import { X, User } from 'lucide-react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalCrearConsignatario({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  // Estilos base
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2"
  const inputBaseStyle = "border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-[#00a8a8] shadow-sm text-gray-700"
  const inputStyle = `w-full ${inputBaseStyle}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
        
        {/* Encabezado Turquesa Centrado (Idéntico a la foto) */}
        <div className="bg-[#00a8a8] py-4 px-6 flex items-center justify-center relative">
          <div className="flex items-center gap-2">
            <User className="text-white" size={20} />
            <h2 className="text-white font-bold text-lg uppercase tracking-wide">Crear Consignatario</h2>
          </div>
          <button 
            onClick={onClose} 
            className="absolute right-4 text-white/80 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {/* Campo 1: Nombre * (Ancho completo) */}
          <div>
            <label className={labelStyle}>Nombre *</label>
            <input type="text" className={inputStyle} />
          </div>

          {/* Campo 2: RIF * (Ancho reducido, fiel a la foto) */}
          <div className="w-1/3">
            <label className={labelStyle}>RIF *</label>
            <input type="text" className={inputStyle} />
          </div>

          {/* Campo 3: Dirección Fiscal (Área de texto) */}
          <div>
            <label className={labelStyle}>Dirección Fiscal</label>
            <textarea 
              rows={4}
              className={`${inputStyle} resize-none bg-white`} 
            ></textarea>
          </div>
        </div>

        {/* Footer con botón Crear (Requerido anteriormente) */}
        <div className="bg-gray-50 px-8 py-4 flex justify-end border-t border-gray-100">
          <button 
            className="bg-[#1ebba3] text-white px-8 py-2 rounded-md font-bold hover:bg-[#17a08b] transition-all shadow-md uppercase text-sm active:scale-95"
          >
            Crear
          </button>
        </div>
      </div>
    </div>
  )
}