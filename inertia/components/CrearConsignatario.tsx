import { X, Save, Building2, UserPlus } from 'lucide-react'
import { useForm } from '@inertiajs/react'

export default function ModalCrearConsignatario({ isOpen, onClose }: any) {
  // Añadimos 'clearErrors' para asegurar limpieza total
  const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
    nombre: '',
    tipoPersona: 'J',
    rif: '',
    statusPago: 'Pago Completo',
    contribuyenteEspecial: false,
    estado: '',
    ciudad: '',
    oficina: 'CARACAS',
    codigoPostal: '',
    direccion: ''
  })

  if (!isOpen) return null

  // FUNCIÓN DE CIERRE CON LIMPIEZA
  const handleClose = () => {
    reset()        // Limpia los datos de todos los campos
    clearErrors()  // Quita los mensajes de error rojos
    onClose()      // Cierra el modal
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/consignatarios', {
      onSuccess: () => {
        reset()
        onClose()
      }
    })
  }

  const labelStyle = "block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1"
  const inputStyle = "w-full border border-gray-200 rounded px-3 py-2 text-sm outline-none focus:border-[#00a8a8] transition-colors text-gray-700 font-medium"

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-gray-100 font-sans">
        
        <div className="bg-[#00a8a8] py-3 px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <UserPlus size={20} className="text-white" />
            <h2 className="text-white font-bold text-base uppercase tracking-tight">Crear Consignatario</h2>
          </div>
          {/* Usamos handleClose aquí también */}
          <button onClick={handleClose} className="text-white hover:text-gray-200 transition-transform hover:rotate-90">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 custom-scrollbar">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={labelStyle}>Nombre*</label>
              <input 
                type="text" 
                value={data.nombre} 
                onChange={e => setData('nombre', e.target.value.toUpperCase())} 
                className={`${inputStyle} ${errors.nombre ? 'border-red-500 bg-red-50' : ''}`} 
                required 
              />
              {errors.nombre && (
                <p className="text-red-500 text-[10px] mt-1 font-bold italic animate-in fade-in duration-300">
                  {errors.nombre}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelStyle}>Tipo</label>
              <select value={data.tipoPersona} onChange={e => setData('tipoPersona', e.target.value)} className={inputStyle}>
                <option value="J">J</option>
                <option value="V">V</option>
                <option value="G">G</option>
              </select>
            </div>
            <div>
              <label className={labelStyle}>RIF*</label>
              <input 
                type="text" 
                value={data.rif} 
                onChange={e => setData('rif', e.target.value.replace(/\D/g, ''))} 
                className={inputStyle} 
                required 
                placeholder="Ej: 123456789"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-center">
            <div>
              <label className={labelStyle}>Status</label>
              <select 
                value={data.statusPago} 
                onChange={e => setData('statusPago', e.target.value)} 
                className={inputStyle}
              >
                <option value="Pago Completo">Pago Completo</option>
                <option value="Pendiente">Pendiente</option>
              </select>
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input 
                type="checkbox" 
                id="especial"
                checked={data.contribuyenteEspecial} 
                onChange={e => setData('contribuyenteEspecial', e.target.checked)}
                className="w-4 h-4 accent-[#00a8a8] cursor-pointer"
              />
              <label htmlFor="especial" className="text-[10px] font-bold text-gray-500 uppercase cursor-pointer">
                Contribuyente especial
              </label>
            </div>
          </div>

          <div className="bg-gray-50/80 p-5 rounded-lg border border-gray-100">
            <h3 className="text-[#00a8a8] font-bold text-xs uppercase mb-4 flex items-center gap-2 border-b border-[#00a8a8]/20 pb-2">
               <Building2 size={14}/> Direccion Fiscal
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelStyle}>Estado*</label>
                <input type="text" value={data.estado} onChange={e => setData('estado', e.target.value.toUpperCase())} className={inputStyle} required />
              </div>
              <div>
                <label className={labelStyle}>Ciudad*</label>
                <input type="text" value={data.ciudad} onChange={e => setData('ciudad', e.target.value.toUpperCase())} className={inputStyle} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className={labelStyle}>Oficina</label>
                <select value={data.oficina} onChange={e => setData('oficina', e.target.value)} className={inputStyle}>
                  <option value="CARACAS">CARACAS</option>
                  <option value="VALENCIA">VALENCIA</option>
                  <option value="MARACAY">MARACAY</option>
                </select>
              </div>
              <div>
                <label className={labelStyle}>Codigo postal</label>
                <input type="text" value={data.codigoPostal} onChange={e => setData('codigoPostal', e.target.value)} className={inputStyle} />
              </div>
            </div>
            <div>
              <label className={labelStyle}>Dirección*</label>
              <textarea 
                value={data.direccion} 
                onChange={e => setData('direccion', e.target.value.toUpperCase())} 
                className={`${inputStyle} h-20 resize-none`} 
                required 
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 pb-2">
            <button 
              type="submit" 
              disabled={processing}
              className="bg-[#1d63b8] text-white px-10 py-3 rounded shadow-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              <Save size={16} />
              {processing ? 'Guardando...' : 'Guardar Consignatario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}