import { X, DollarSign, CheckCircle2 } from 'lucide-react'

export default function DetalleGastosBL({ isOpen, onClose, contrato }: any) {
  if (!isOpen || !contrato) return null

  const gastos = contrato.grupoGasto?.detalles || []

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 font-sans">
        
        {/* Header con el azul de EIR PLUS */}
        <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <DollarSign size={20} />
            <h2 className="font-bold text-sm uppercase tracking-tight">Gastos a Nivel de BL</h2>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-4 border-b pb-2">
            Desglose de Gastos Administrativos - Contrato {contrato.numeroContrato}
          </p>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 w-10"></th>
                  <th className="px-2 py-3 text-[10px] font-black text-gray-500 uppercase">Concepto</th>
                  <th className="px-4 py-3 text-[10px] font-black text-gray-500 uppercase text-center">IVA</th>
                  <th className="px-4 py-3 text-[10px] font-black text-gray-500 uppercase text-right">Monto (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {gastos.length > 0 ? (
                  gastos.map((g: any, index: number) => (
                    <tr key={index} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-4 text-emerald-500"><CheckCircle2 size={16} /></td>
                      <td className="px-2 py-4 text-xs font-bold text-gray-700 uppercase tracking-tight">{g.concepto}</td>
                      <td className="px-4 py-4 text-xs font-black text-gray-400 text-center">{(g.iva * 100)}%</td>
                      <td className="px-4 py-4 text-sm font-black text-blue-700 text-right">
                        ${Number(g.monto).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-gray-400 text-[10px] font-bold uppercase italic">
                      No hay gastos administrativos definidos para este contrato.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-8 py-2.5 bg-gray-800 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-gray-700 transition-all">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}