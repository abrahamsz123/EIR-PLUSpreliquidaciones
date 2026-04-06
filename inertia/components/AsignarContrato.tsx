import { useState } from 'react'
import { X, FileSignature, CheckCircle2, Search, AlertCircle } from 'lucide-react'
import { useForm } from '@inertiajs/react'

export default function AsignarContratoModal({ isOpen, onClose, houseId, contratos, currentContratoId }: any) {
  const [busqueda, setBusqueda] = useState('')
  
  const { data, setData, post, processing } = useForm({
    houseId: houseId,
    // 2. Inicializamos con el ID actual si existe
    contratoId: currentContratoId || '' 
  })

  if (!isOpen) return null

  // Filtrado en tiempo real dentro del modal
  const contratosFiltrados = contratos.filter((c: any) => 
    c.nombreContrato.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.numeroContrato.toLowerCase().includes(busqueda.toLowerCase())
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/bl-house/asignar-contrato', {
      onSuccess: () => onClose(),
    })
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 font-sans">
        
        {/* Header */}
        <div className="bg-[#134e6f] py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <FileSignature size={20} />
            <h2 className="font-bold text-sm uppercase tracking-tight">Asignar Contrato de Servicio</h2>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Buscador interno */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Buscar por nombre o número..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500 transition-all"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
            {contratosFiltrados.length > 0 ? (
              contratosFiltrados.map((c: any) => (
                <div 
                  key={c.id}
                  onClick={() => setData('contratoId', c.id)}
                  className={`group flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    data.contratoId == c.id 
                    ? 'border-blue-500 bg-blue-50/50' 
                    : 'border-gray-50 hover:border-blue-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-black text-xs text-gray-700 uppercase tracking-tight">{c.nombreContrato}</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Ref: {c.numeroContrato} - {c.moneda}</span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    data.contratoId == c.id ? 'border-blue-500 bg-blue-500' : 'border-gray-200'
                  }`}>
                    {data.contratoId == c.id && <CheckCircle2 size={14} className="text-white" />}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center flex flex-col items-center gap-2">
                <AlertCircle size={32} className="text-amber-400 opacity-50" />
                <p className="text-xs text-gray-400 font-bold uppercase italic">No se hallaron contratos compatibles</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t pt-5">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-6 py-2.5 text-[10px] font-black text-gray-400 uppercase tracking-widest hover:bg-gray-100 rounded-lg transition-all"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={processing || !data.contratoId}
              className="bg-[#1d63b8] text-white px-8 py-2.5 rounded-lg shadow-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50 transition-all border-b-4 border-blue-900 active:border-b-0"
            >
              Vincular Contrato
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}