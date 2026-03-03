import { X, ArrowRight, ArrowLeft } from 'lucide-react'
import { router } from '@inertiajs/react'
import { useState } from 'react'

export default function AsignarEquiposModal({ isOpen, onClose, blHouseId, equiposDisponibles, equiposAsignados }: any) {
  const [selectedToAssign, setSelectedToAssign] = useState<number[]>([])
  const [selectedToUnassign, setSelectedToUnassign] = useState<number[]>([])

  if (!isOpen) return null

  const handleAction = (url: string, ids: number[]) => {
    if (ids.length === 0) return
    router.post(url, { blHouseId, equipoIds: ids }, {
      onSuccess: () => {
        setSelectedToAssign([])
        setSelectedToUnassign([])
      }
    })
  }

  const cardStyle = "flex items-center justify-between p-2 mb-2 rounded border text-[11px] font-sans transition-all cursor-pointer"

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 font-sans">
        
        <div className="bg-[#00a8a8] py-3 px-6 flex items-center justify-between text-white">
          <h2 className="font-bold text-sm uppercase tracking-wider">Gestión de Equipos para este House</h2>
          <button onClick={onClose} className="hover:rotate-90 transition-transform"><X size={20} /></button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50/30">
          {/* LADO IZQUIERDO: DISPONIBLES */}
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase mb-3 tracking-widest">Contenedores Libres (MBL)</p>
            <div className="h-64 overflow-y-auto bg-white border rounded-lg p-3 custom-scrollbar">
              {equiposDisponibles.map((eq: any) => (
                <div key={eq.id} onClick={() => setSelectedToAssign(prev => prev.includes(eq.id) ? prev.filter(i => i !== eq.id) : [...prev, eq.id])}
                  className={`${cardStyle} ${selectedToAssign.includes(eq.id) ? 'border-[#00a8a8] bg-[#00a8a8]/5 text-[#00a8a8]' : 'border-gray-100 hover:bg-gray-50'}`}>
                  <span className="font-mono font-bold">{eq.codigoEquipo}</span>
                  <div className="w-4 h-4 rounded border border-gray-300 flex items-center justify-center">
                    {selectedToAssign.includes(eq.id) && <div className="w-2 h-2 bg-[#00a8a8] rounded-sm" />}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => handleAction('/dashboard/equipos/asignar', selectedToAssign)}
              className="w-full mt-3 bg-[#00a8a8] text-white py-2 rounded font-bold text-[10px] uppercase flex items-center justify-center gap-2 hover:bg-[#17a08b] disabled:opacity-30"
              disabled={selectedToAssign.length === 0}>
              Asignar Seleccionados <ArrowRight size={14} />
            </button>
          </div>

          {/* LADO DERECHO: YA ASIGNADOS */}
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase mb-3 tracking-widest">Contenedores en este House</p>
            <div className="h-64 overflow-y-auto bg-white border rounded-lg p-3 custom-scrollbar">
              {equiposAsignados.map((eq: any) => (
                <div key={eq.id} onClick={() => setSelectedToUnassign(prev => prev.includes(eq.id) ? prev.filter(i => i !== eq.id) : [...prev, eq.id])}
                  className={`${cardStyle} ${selectedToUnassign.includes(eq.id) ? 'border-red-400 bg-red-50 text-red-600' : 'border-gray-100 hover:bg-gray-50'}`}>
                  <span className="font-mono font-bold">{eq.codigoEquipo}</span>
                  <div className="w-4 h-4 rounded border border-gray-300 flex items-center justify-center">
                    {selectedToUnassign.includes(eq.id) && <div className="w-2 h-2 bg-red-500 rounded-sm" />}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => handleAction('/dashboard/equipos/desasignar', selectedToUnassign)}
              className="w-full mt-3 bg-red-50 text-red-600 border border-red-200 py-2 rounded font-bold text-[10px] uppercase flex items-center justify-center gap-2 hover:bg-red-100 disabled:opacity-30"
              disabled={selectedToUnassign.length === 0}>
              <ArrowLeft size={14} /> Quitar del House
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}