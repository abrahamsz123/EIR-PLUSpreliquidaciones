import { X } from 'lucide-react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CrearEquipo({ isOpen, onClose, onSuccess }: Props) {
  if (!isOpen) return null;

  const labelStyle = "block text-sm font-medium text-gray-600 mb-1"
  const inputStyle = "w-full border border-gray-200 rounded-md px-4 py-2 outline-none focus:ring-1 focus:ring-[#00a8a8] shadow-sm text-gray-700"
  const selectStyle = "w-full border border-gray-200 rounded-md px-4 py-2 bg-white shadow-sm outline-none focus:ring-1 focus:ring-[#00a8a8] text-gray-400 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[right_12px_center] bg-no-repeat"

  const handleCrear = () => {
    onSuccess(); 
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-lg bg-white rounded-md shadow-2xl overflow-hidden">
        <div className="bg-[#00a8a8] py-3 px-6 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">Crear Equipo para este BL Master</h2>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="p-8 space-y-6">
          <div>
            <label className={labelStyle}>Codigo del Equipo*</label>
            <input type="text" className={inputStyle} />
            <p className="text-xs text-gray-500 mt-1.5 font-medium">El Código debe componerse de 4 letras y 7 números</p>
          </div>
          <div>
            <label className={labelStyle}>Tipo Equipo*</label>
            <select className={selectStyle}><option value="" disabled selected>Seleccione un tipo de equipo</option></select>
          </div>
        </div>

        <div className="px-8 py-4 flex justify-end border-t border-gray-50">
          <button 
            onClick={handleCrear} 
            className="bg-[#1ebba3] text-white px-8 py-2 rounded-md font-bold hover:bg-[#17a08b] transition-all shadow-md text-sm active:scale-95"
          >
            Crear
          </button>
        </div>
      </div>
    </div>
  )
}