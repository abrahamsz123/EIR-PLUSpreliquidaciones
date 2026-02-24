import { useEffect } from 'react'
import { X, Ship, Plus } from 'lucide-react'
import { useForm } from '@inertiajs/react'

export default function CrearBuque({ isOpen, onClose, navieras, preSelectedNavieraId }: any) {
  
  // useForm gestiona el estado y el envío de datos
  const { data, setData, post, processing, reset } = useForm({
    nombre: '',
    tipo: 'BUQUE DE GRAN CALADO', // Valor por default solicitado
    navieraId: '',
    referencia: ''
  })

  useEffect(() => {
    if (isOpen && preSelectedNavieraId) {
      // Forzamos a que sea string para que coincida con el valor del select
      setData('navieraId', String(preSelectedNavieraId))
    }
  }, [isOpen, preSelectedNavieraId]) 

  if (!isOpen) return null;

  // FUNCIÓN DEL BOTÓN CREAR
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Enviamos el POST a la ruta que creamos
    post('/buques', {
      onSuccess: () => {
        reset()   // Limpia el formulario tras el éxito
        onClose() // Cierra el modal automáticamente
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      {/* El form ahora usa onSubmit para procesar el botón de Crear */}
      <form onSubmit={handleSave} className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
        
        <div className="bg-[#00a8a8] py-4 px-6 flex items-center justify-between">
          <div className="flex-1 flex justify-center items-center gap-2">
            <Ship className="text-white" size={20} />
            <h2 className="text-white font-bold text-lg uppercase tracking-wide">Crear Buque</h2>
          </div>
          <button type="button" onClick={onClose} className="text-white/80 hover:text-white"><X size={24} /></button>
        </div>

        <div className="p-8 space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Nombre del buque</label>
            <input 
              type="text" 
              value={data.nombre}
              onChange={e => setData('nombre', e.target.value)}
              placeholder="Ej: SKY LIGHT"
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-700" 
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Tipo</label>
            <select 
              value={data.tipo}
              onChange={e => setData('tipo', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="BUQUE DE GRAN CALADO">BUQUE DE GRAN CALADO</option>
              <option value="PORTACONTENEDORES">PORTACONTENEDORES</option>
              <option value="CARGUERO GENERAL">CARGUERO GENERAL</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Naviera</label>
            <select 
              value={data.navieraId}
              onChange={e => setData('navieraId', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white text-gray-700 shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Seleccione la naviera...</option>
              {navieras?.map((n: any) => (
                <option key={n.id} value={n.id}>{n.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Referencia</label>
            <input 
              type="text" 
              value={data.referencia}
              onChange={e => setData('referencia', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-700" 
            />
          </div>
        </div>

        <div className="bg-gray-50 px-8 py-4 flex justify-end border-t border-gray-100">
          <button 
            type="submit" // Cambiado a submit para que dispare el handleSave
            disabled={processing}
            className="bg-[#48bb78] text-white px-8 py-2 rounded-md font-bold hover:bg-green-600 transition-all flex items-center gap-2 shadow-md uppercase text-sm"
          >
            <Plus size={18} />
            {processing ? 'Guardando...' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  )
}