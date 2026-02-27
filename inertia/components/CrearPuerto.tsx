import { useForm } from '@inertiajs/react'
import { X, Save, Anchor } from 'lucide-react'

export default function ModalCrearPuerto({ isOpen, onClose }: any) {
  // Extraemos las herramientas de useForm
  const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
    nombre: ''
  })

  if (!isOpen) return null

  // Función de cierre total: limpia datos y mensajes rojos
  const handleClose = () => {
    reset()
    clearErrors()
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/puertos', {
      onSuccess: () => {
        reset()
        onClose()
      },
      // Esto asegura que si hay errores de validación, el modal NO se cierre
      preserveScroll: true 
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-gray-100 font-sans text-gray-700">
        
        {/* Cabecera Verde */}
        <div className="bg-[#48bb78] p-4 flex justify-between items-center text-white font-bold">
          <div className="flex items-center gap-2">
            <Anchor size={20} />
            <h3 className="uppercase text-sm tracking-wider">Nuevo Puerto de Embarque</h3>
          </div>
          <button onClick={handleClose} className="hover:rotate-90 transition-transform">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 tracking-widest">
              Nombre del Puerto *
            </label>
            <input 
              type="text"
              value={data.nombre}
              onChange={e => setData('nombre', e.target.value.toUpperCase())}
              placeholder="Ej: MIAMI"
              // Si hay error, el borde se pone rojo automáticamente
              className={`w-full border rounded-md px-4 py-2.5 outline-none transition-all font-bold ${
                errors.nombre ? 'border-red-500 bg-red-50' : 'border-gray-300 focus:ring-2 focus:ring-green-500'
              }`}
              required
              autoFocus
            />
            {/* Mensaje de aviso dinámico del servidor */}
            {errors.nombre && (
              <p className="text-red-500 text-[10px] mt-2 font-bold italic animate-in slide-in-from-top-1">
                {errors.nombre}
              </p>
            )}
          </div>

          <button 
            type="submit" 
            disabled={processing} 
            className="w-full bg-[#48bb78] text-white py-3 rounded-lg font-bold hover:bg-green-600 transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50 uppercase text-xs tracking-widest"
          >
            <Save size={18} />
            {processing ? 'Guardando...' : 'Registrar Puerto'}
          </button>
        </form>
      </div>
    </div>
  )
}