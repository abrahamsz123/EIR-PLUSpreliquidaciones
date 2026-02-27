import { X, UserPlus, Save } from 'lucide-react'
import { useForm } from '@inertiajs/react'

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function CrearEmbarcador({ isOpen, onClose }: Props) {
  // Añadimos 'clearErrors' para limpiar los mensajes rojos
  const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
    nombre: '',
    tipoEntidad: 'EMBARCADOR', 
  })

  if (!isOpen) return null;

  // FUNCIÓN DE CIERRE CON LIMPIEZA
  const handleClose = () => {
    reset()        // Vacía los campos de texto
    clearErrors()  // Borra los mensajes de error en rojo
    onClose()      // Cierra el modal
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/entidades', {
      onSuccess: () => {
        reset()
        onClose()
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 text-gray-700">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden font-sans border border-gray-100">
        
        <div className="bg-[#00a8a8] py-4 px-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <UserPlus size={20} />
            <h2 className="font-bold text-lg uppercase tracking-wide">Nuevo Embarcador</h2>
          </div>
          {/* Usamos handleClose aquí */}
          <button onClick={handleClose} className="hover:rotate-90 transition-transform">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">
              Nombre o Razón Social *
            </label>
            <input 
              type="text" 
              value={data.nombre}
              onChange={e => setData('nombre', e.target.value.toUpperCase())}
              placeholder="Ej: MARITIMA CARIBE, C.A."
              className={`w-full border rounded-md px-4 py-2.5 outline-none transition-all shadow-sm font-bold text-gray-700 focus:ring-2 focus:ring-[#00a8a8] ${
                errors.nombre ? 'border-red-500 bg-red-50' : 'border-gray-200'
              }`} 
              required
              autoFocus
            />
            
            {errors.nombre && (
              <p className="text-red-500 text-[10px] mt-1 font-bold italic animate-in fade-in duration-300">
                {errors.nombre}
              </p>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit"
              disabled={processing}
              className="bg-[#00a8a8] text-white px-10 py-3 rounded-md font-bold hover:bg-[#17a08b] transition-all shadow-md active:scale-95 flex items-center gap-2 uppercase text-sm disabled:opacity-50"
            >
              <Save size={18} />
              {processing ? 'Guardando...' : 'Crear Embarcador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}