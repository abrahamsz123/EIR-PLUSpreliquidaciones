import { useState } from 'react'
import { X, Package, ChevronDown, LayoutList } from 'lucide-react'

export default function VerCondicionesEquipoModal({ isOpen, onClose, contrato, blHouseCodigo }: any) {
  const [filtroEquipo, setFiltroEquipo] = useState('TODOS')
  const [expandedRows, setExpandedRows] = useState<number[]>([])

  if (!isOpen || !contrato) return null

  const condiciones = contrato.condicionesEquipo || []
  
  // Obtener siglas únicas para el filtro
  const equiposUnicos = Array.from(new Set(condiciones.map((c: any) => c.tipoEquipo?.siglas)))

  const condicionesFiltradas = filtroEquipo === 'TODOS' 
    ? condiciones 
    : condiciones.filter((c: any) => c.tipoEquipo?.siglas === filtroEquipo)

  const toggleRow = (id: number) => {
    setExpandedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id])
  }

  const thStyle = "px-3 py-3 text-[10px] font-black text-gray-500 uppercase tracking-tighter border-b border-gray-100 text-center"
  const tdStyle = "px-3 py-4 text-[11px] font-bold text-gray-700 text-center"

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-[95vw] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 font-sans">
        
        {/* HEADER */}
        <div className="bg-[#4184c4] py-4 px-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <LayoutList size={20} />
            <h2 className="font-bold text-sm uppercase tracking-tight">
              Detalles del BL House - {blHouseCodigo} por Tipo de Equipo
            </h2>
          </div>
          <button onClick={onClose} className="hover:rotate-90 transition-transform"><X size={20} /></button>
        </div>

        <div className="p-8 max-h-[85vh] overflow-y-auto custom-scrollbar">
          
          {/* FILTRO */}
          <div className="mb-8 flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100 w-fit">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filtrar por:</label>
            <select 
              className="bg-white border border-gray-200 rounded-md px-3 py-1.5 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
              value={filtroEquipo}
              onChange={(e) => setFiltroEquipo(e.target.value)}
            >
              <option value="TODOS">MOSTRAR TODOS</option>
              {equiposUnicos.map((sigla: any) => (
                <option key={sigla} value={sigla}>{sigla}</option>
              ))}
            </select>
          </div>

          <div className="space-y-12">
            {condicionesFiltradas.map((cond: any) => (
              <div key={cond.id} className="animate-in slide-in-from-bottom-2 duration-500">
                <h3 className="text-xl font-black text-gray-800 mb-4 flex items-center gap-2">
                  <Package className="text-blue-500" size={24} />
                  Tipo de Equipo: <span className="text-blue-600">{cond.tipoEquipo?.siglas}</span>
                </h3>

                <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
                  <table className="w-full border-collapse bg-white">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className={thStyle}>Deposito</th>
                        <th className={thStyle}>Demora</th>
                        <th className={thStyle}>Dias Libres</th>
                        <th className={thStyle}>Intervalo</th>
                        <th className={thStyle}>Seguro</th>
                        <th className={thStyle}>Cobertura</th>
                        <th className={thStyle}>Deducible</th>
                        <th className={thStyle}>Multa</th>
                        <th className={thStyle}>Grupo de gastos</th>
                        <th className={thStyle}>Recovery Fee (i)</th>
                        <th className={thStyle}>Codigo Factura</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-gray-50/30 transition-colors">
                        <td className={tdStyle}>{cond.montoDeposito} {contrato.moneda}</td>
                        <td className={tdStyle}>{cond.montoDemoraDiaria} {contrato.moneda}</td>
                        <td className={tdStyle}><span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full">{cond.diasLibres}</span></td>
                        <td className={tdStyle}>{cond.intervalo}</td>
                        <td className={tdStyle}>{cond.montoSeguro}</td>
                        <td className={tdStyle}>{cond.cobertura}</td>
                        <td className={tdStyle}>{cond.deducible}</td>
                        <td className={tdStyle}>{cond.multa}</td>
                        <td className="px-3 py-4 text-center">
                          <button 
                            onClick={() => toggleRow(cond.id)}
                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all flex items-center gap-2 mx-auto ${
                              expandedRows.includes(cond.id) 
                                ? 'bg-blue-600 text-white shadow-md' 
                                : 'bg-gray-100 text-blue-600 hover:bg-blue-50'
                            }`}
                          >
                            {cond.grupoGasto?.nombre}
                            <ChevronDown size={14} className={`transition-transform ${expandedRows.includes(cond.id) ? 'rotate-180' : ''}`} />
                          </button>
                        </td>
                        <td className={tdStyle}>{cond.recoveryFee}</td>
                        <td className={tdStyle}><span className="text-gray-400 font-mono">{cond.codigoFactura}</span></td>
                      </tr>

                      {/* SUB-TABLA DESPLEGABLE */}
                      {expandedRows.includes(cond.id) && (
                        <tr>
                          <td colSpan={11} className="p-6 bg-blue-50/30 border-t border-blue-100">
                            <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden animate-in slide-in-from-top-2 duration-300">
                              <table className="w-full text-left">
                                <thead>
                                  <tr className="bg-blue-600 text-white">
                                    <th className="px-6 py-3 text-[10px] font-black uppercase">Concepto</th>
                                    <th className="px-6 py-3 text-[10px] font-black uppercase text-center">Monto</th>
                                    <th className="px-6 py-3 text-[10px] font-black uppercase text-center">IVA</th>
                                    <th className="px-6 py-3 text-[10px] font-black uppercase text-center">Periodicidad</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                  {cond.grupoGasto?.detalles?.map((g: any, idx: number) => (
                                    <tr key={idx} className="hover:bg-blue-50/50">
                                      <td className="px-6 py-4 text-xs font-bold text-gray-700 uppercase">{g.concepto}</td>
                                      <td className="px-6 py-4 text-xs font-black text-blue-700 text-center">${Number(g.monto).toFixed(2)}</td>
                                      <td className="px-6 py-4 text-xs font-bold text-gray-400 text-center">{(g.iva * 100).toFixed(1)}%</td>
                                      <td className="px-6 py-4 text-xs font-bold text-gray-500 text-center uppercase">{g.periodicidad}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 px-8 py-5 border-t border-gray-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-10 py-3 bg-gray-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-700 transition-all shadow-lg active:scale-95"
          >
            Cerrar Visualización
          </button>
        </div>
      </div>
    </div>
  )
}