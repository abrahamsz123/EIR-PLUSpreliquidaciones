import { X, Save } from 'lucide-react'
import { useForm } from '@inertiajs/react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
  blMasterId: number;
  tipoEquipos: any[];
}

export default function CrearEquipo({ isOpen, onClose, blMasterId, tipoEquipos }: Props) {
  // Inicializamos el formulario de Inertia
  const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
    blMasterId: blMasterId,
    codigoEquipo: '',
    tipoEquipoId: '',
  })

  if (!isOpen) return null;

  const labelStyle = "block text-xs font-bold text-gray-400 uppercase mb-1"
  const inputStyle = "w-full border border-gray-200 rounded-md px-4 py-2.5 outline-none font-bold text-gray-700 focus:ring-1 focus:ring-[#00a8a8] shadow-sm transition-all"
  const selectStyle = "w-full border border-gray-200 rounded-md px-4 py-2.5 bg-white shadow-sm outline-none focus:ring-1 focus:ring-[#00a8a8] text-gray-700 font-bold appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-[length:16px_16px] bg-[right_12px_center] bg-no-repeat"

  const handleClose = () => {
    reset()
    clearErrors()
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Enviamos a la ruta que definimos en el controlador
    post('/dashboard/equipos', {
      onSuccess: () => {
        reset()
        onClose()
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div className="w-full max-w-lg bg-white rounded-md shadow-2xl overflow-hidden border border-gray-100">
        
        {/* Cabecera Teal */}
        <div className="bg-[#00a8a8] py-3 px-6 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg uppercase tracking-tight">Crear Equipo para este BL Master</h2>
          <button onClick={handleClose} className="text-white/80 hover:text-white hover:rotate-90 transition-all"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Input Código */}
          <div>
            <label className={labelStyle}>Codigo del Equipo*</label>
            <input 
              type="text" 
              value={data.codigoEquipo}
              onChange={e => setData('codigoEquipo', e.target.value.toUpperCase())}
              placeholder="Ej: ABCD1234567"
              className={`${inputStyle} ${errors.codigoEquipo ? 'border-red-500 bg-red-50' : ''}`}
              required 
            />
            {errors.codigoEquipo ? (
               <p className="text-red-500 text-[10px] mt-1 font-bold italic">{errors.codigoEquipo}</p>
            ) : (
               <p className="text-[10px] text-gray-400 mt-1.5 font-medium uppercase italic">4 letras y 7 números</p>
            )}
          </div>

          {/* Selector de Tipo (Nutrido por el Seeder) */}
          <div>
            <label className={labelStyle}>Tipo Equipo*</label>
            <select 
              value={data.tipoEquipoId}
              onChange={e => setData('tipoEquipoId', e.target.value)}
              className={selectStyle}
              required
            >
              <option value="" disabled>Seleccione un tipo de equipo</option>
              {tipoEquipos?.map((t: any) => (
                <option key={t.id} value={t.id}>{t.nombre} ({t.siglas})</option>
              ))}
            </select>
          </div>

          {/* Botón de Guardado */}
          <div className="pt-4 flex justify-end border-t border-gray-50">
            <button 
              type="submit" 
              disabled={processing}
              className="bg-[#1ebba3] text-white px-10 py-2.5 rounded-md font-bold hover:bg-[#17a08b] transition-all shadow-md text-xs uppercase flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={16} />
              {processing ? 'Guardando...' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}