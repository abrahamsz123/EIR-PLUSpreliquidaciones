import { useState } from 'react'
import { router } from '@inertiajs/react'
import { 
  Search, FileText,  Eye,  ArrowRight, CheckCircle2, Package
} from 'lucide-react'

export default function BuscarPreliquidacion({ resultados = [], filtros }: any) {
  const [q, setQ] = useState(filtros?.q || '')
  const [selectedPre, setSelectedPre] = useState<any | null>(null)

  const handleSearch = () => {
    if (!q.trim()) return 
    setSelectedPre(null) 
    router.get('/dashboard/preliqui/busqueda', { q: q.trim() }, { 
      preserveState: true,
      replace: true 
    })
  }

  const formatFechaBDD = (fechaStr: string) => {
    if (!fechaStr) return '---'
    const soloFecha = fechaStr.split('T')[0]
    const [year, month, day] = soloFecha.split('-')
    return `${day}/${month}/${year}`
  }

  const getStatusBadge = (s: string) => {
    const colors: any = {
      'Creado': 'bg-blue-50 text-[#1d63b8] border-blue-100',
      'Finalizada': 'bg-emerald-50 text-emerald-700 border-emerald-100',
      'Anulado': 'bg-rose-50 text-rose-700 border-rose-100',
    }
    return (
      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${colors[s] || 'bg-gray-50'}`}>
        {s}
      </span>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 w-full max-w-[1600px] mx-auto pb-10">
      
      {/* 1. CABECERA */}
      <div className="flex items-center gap-3 ml-1">
        <div className="bg-[#1d63b8] p-2 rounded-lg text-white shadow-md">
          <FileText size={18} />
        </div>
        <h1 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Buscador de Preliquidación</h1>
      </div>

      {/* 2. FILTRO DE BÚSQUEDA */}
      <div className="bg-white p-5 rounded-[1.5rem] shadow-xl border border-slate-100 flex items-center gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-3 text-slate-300 group-focus-within:text-[#1d63b8] transition-colors" size={20} />
          <input 
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ingrese el número de control exacto..."
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-transparent rounded-2xl focus:border-[#1d63b8] focus:bg-white transition-all font-black text-slate-700 outline-none text-sm shadow-inner"
          />
        </div>
        <button 
          onClick={handleSearch}
          className="bg-[#1d63b8] hover:bg-blue-700 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center gap-3 active:scale-95 shadow-lg shadow-blue-100"
        >
          Filtrar Registro <ArrowRight size={16} />
        </button>
      </div>

      {/* 3. TABLA DE RESPUESTA (DISTRIBUCIÓN EQUILIBRADA) */}
      <div className="bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse table-fixed">
          <thead>
            <tr className="bg-[#1d63b8] text-white">
              <th className="w-[6%] px-4 py-4 text-[9px] font-black uppercase tracking-widest text-center">Nº</th>
              <th className="w-[12%] px-4 py-4 text-[9px] font-black uppercase tracking-widest text-center">BL House</th>
              <th className="w-[18%] px-4 py-4 text-[9px] font-black uppercase tracking-widest text-center">Equipos</th>
              <th className="w-[23%] px-4 py-4 text-[9px] font-black uppercase tracking-widest">Consolidador</th>
              <th className="w-[23%] px-4 py-4 text-[9px] font-black uppercase tracking-widest">Consignatario</th>
              <th className="w-[10%] px-4 py-4 text-[9px] font-black uppercase tracking-widest text-center">F. Solicitud</th>
              <th className="w-[8%] px-4 py-4 text-[9px] font-black uppercase tracking-widest text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultados.length > 0 ? resultados.map((item: any) => (
              <tr 
                key={item.id} 
                onClick={() => setSelectedPre(item)}
                className={`cursor-pointer transition-all duration-200 group ${
                  selectedPre?.id === item.id 
                  ? 'bg-blue-50 ring-2 ring-inset ring-[#1d63b8]' 
                  : 'hover:bg-slate-50'
                }`}
              >
                <td className="px-4 py-6 text-center">
                   <span className={`font-black text-xs ${selectedPre?.id === item.id ? 'text-[#1d63b8]' : 'text-slate-400'}`}>
                     #{item.numeroControl}
                   </span>
                </td>
                
                <td className="px-4 py-6 text-center">
                  <span className="font-black text-slate-800 text-[11px] uppercase tracking-tighter">{item.house?.codigoBl}</span>
                </td>

                <td className="px-4 py-6 text-center">
                  <div className="flex flex-wrap justify-center gap-1">
                    {item.equipos?.map((eq: any, idx: number) => (
                      <div key={idx} className="flex items-center bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm">
                        <Package size={10} className="text-[#1d63b8] mr-1 opacity-60" />
                        <span className="text-[8px] font-black text-slate-500 uppercase">{eq.codigoEquipo}</span>
                      </div>
                    ))}
                  </div>
                </td>

                <td className="px-4 py-6 border-l border-slate-50">
                  <p className="text-[10px] font-bold text-slate-600 truncate uppercase leading-tight">
                    {item.house?.consolidador?.nombre}
                  </p>
                </td>

                <td className="px-4 py-6 border-l border-slate-50">
                  <p className="text-[10px] font-bold text-slate-500 truncate uppercase leading-tight">
                    {item.house?.consignatario?.nombre}
                  </p>
                </td>

                <td className="px-4 py-6 text-center">
                  <span className="text-[10px] font-black font-mono text-slate-500">
                    {formatFechaBDD(item.fechaSolicitud)}
                  </span>
                </td>

                <td className="px-4 py-6 text-center">
                  {getStatusBadge(item.status)}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={7} className="px-4 py-28 text-center bg-slate-50/10">
                  <div className="flex flex-col items-center gap-4 opacity-20 text-[#1d63b8]">
                    <Search size={60} />
                    <p className="font-black uppercase tracking-[0.4em] text-sm text-slate-900">Módulo de Consulta</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. BOTÓN DE ACCIÓN FINAL */}
      <div className="flex justify-center h-20 items-center">
        {selectedPre ? (
          <div className="flex flex-col items-center gap-4 animate-in zoom-in slide-in-from-bottom-4 duration-300">
             <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] bg-white px-6 py-2 rounded-full border border-slate-100 shadow-sm">
                <CheckCircle2 size={14} className="text-emerald-500" />
                Preliquidación <span className="text-[#1d63b8] font-black">#{selectedPre.numeroControl}</span> seleccionada
             </div>
             <button 
                onClick={() => router.get(`/dashboard/preliqui/ver/${selectedPre.id}`)}
                className="bg-slate-900 hover:bg-black text-white px-16 py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] flex items-center gap-4 shadow-2xl transition-all active:scale-95 border-b-4 border-slate-800"
             >
               <Eye size={20} /> Ver Preliquidacion Completa
             </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-300">
             <ArrowRight size={14} />
             <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">
               Seleccione un registro de la tabla para visualizarlo
             </p>
          </div>
        )}
      </div>
    </div>
  )
}