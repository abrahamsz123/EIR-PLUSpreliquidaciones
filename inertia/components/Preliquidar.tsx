import { useState, useEffect } from 'react'
import axios from 'axios'
import { router } from '@inertiajs/react' 
import { 
  Calendar, Search, Package, CheckCircle2, ChevronRight, 
  ArrowRight, FileStack, ClipboardCheck, FileText, Loader2,
  Anchor, User, Briefcase
} from 'lucide-react'

export default function Preliquidar({ navieras }: any) {
  const [fechaDevolucion, setFechaDevolucion] = useState(new Date().toISOString().split('T')[0])
  const [selectedNaviera, setSelectedNaviera] = useState('')
  const [tipoBusqueda, setTipoBusqueda] = useState('Por equipo')
  const [query, setQuery] = useState('')
  
  const [sugerencias, setSugerencias] = useState<string[]>([])
  const [showSugerencias, setShowSugerencias] = useState(false)
  const [blsResultantes, setBlsResultantes] = useState<any[]>([])
  const [blSeleccionadoId, setBlSeleccionadoId] = useState<number | null>(null)
  
  const [equiposSeleccionados, setEquiposSeleccionados] = useState<number[]>([])
  const [loading, setLoading] = useState(false)

  // LOGICA DE SUGERENCIAS
  useEffect(() => {
    const buscarSugerencias = async () => {
      if (query.length >= 4) {
        try {
          const { data } = await axios.get('/dashboard/preliqui/sugerir', {
            params: { tipo: tipoBusqueda, query: query, navieraId: selectedNaviera }
          })
          setSugerencias(data)
          setShowSugerencias(data.length > 0)
        } catch (e) { console.error(e) }
      } else { setShowSugerencias(false) }
    }
    const timer = setTimeout(buscarSugerencias, 300)
    return () => clearTimeout(timer)
  }, [query, tipoBusqueda, selectedNaviera])

  const ejecutarBusqueda = async (e?: any) => {
    if (e) e.preventDefault()
    setLoading(true)
    setShowSugerencias(false)
    setBlSeleccionadoId(null)
    setEquiposSeleccionados([])

    try {
      const { data } = await axios.get('/dashboard/preliqui/buscar', {
        params: { tipo: tipoBusqueda, query: query, navieraId: selectedNaviera }
      })
      setBlsResultantes(data)
    } catch (error) { console.error("Error en búsqueda:", error) }
    finally { setLoading(false) }
  }

  const currentBl = blsResultantes.find((h: any) => h.id === blSeleccionadoId)

  const toggleEquipo = (equipoId: number) => {
    setEquiposSeleccionados(prev => 
      prev.includes(equipoId) 
        ? prev.filter(id => id !== equipoId) 
        : [...prev, equipoId]
    )
  }

  // --- FUNCIÓN PARA NAVEGAR ---
  const handlePreliquidar = () => {
    if (!blSeleccionadoId || equiposSeleccionados.length === 0) {
      alert("Seleccione un BL y equipos.");
      return;
    }
    
    // Enviamos la fecha de devolución seleccionada como 'fechaHasta'
    router.get(`/dashboard/preliqui/configurar/${blSeleccionadoId}`, {
      equipos: equiposSeleccionados.join(','),
      fechaHasta: fechaDevolucion 
    })
  }

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6 animate-in fade-in duration-700">
      
      {/* 1. BARRA DE FILTROS Y BÚSQUEDA */}
      <form onSubmit={ejecutarBusqueda} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap md:flex-nowrap items-center gap-4">
        <div className="flex items-center gap-3 border-r border-gray-100 pr-4 shrink-0">
          <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600"><Calendar size={20} /></div>
          <div><p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Fecha Devolución</p><input type="date" value={fechaDevolucion} onChange={(e) => setFechaDevolucion(e.target.value)} className="text-sm font-bold text-gray-700 outline-none border-none p-0 bg-transparent focus:ring-0"/></div>
        </div>

        <div className="shrink-0">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Naviera</p>
            <select value={selectedNaviera} onChange={(e) => { setSelectedNaviera(e.target.value); setBlsResultantes([]); setBlSeleccionadoId(null); }} className="bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-500 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Todas las Navieras</option>
                {navieras?.map((n: any) => <option key={n.id} value={n.id}>{n.nombre}</option>)}
            </select>
        </div>

        <div className="flex-1 flex items-end gap-2 relative">
            <div className="flex flex-1 bg-gray-100 p-1 rounded-xl border border-gray-200">
                <select value={tipoBusqueda} onChange={(e) => { setTipoBusqueda(e.target.value); setQuery(''); setSugerencias([]); }} className="bg-white border-none rounded-lg text-[10px] font-black uppercase text-gray-400 shadow-sm px-3 outline-none">
                    <option value="Por equipo">Equipo</option>
                    <option value="Por código bl">BL</option>
                    <option value="Por consolidador">Consolidador</option>
                </select>
                <input type="text" placeholder="Mínimo 4 caracteres..." className="bg-transparent border-none flex-1 text-sm px-4 outline-none font-bold text-gray-700 uppercase" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>

            {showSugerencias && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                {sugerencias.map((s, i) => (
                  <button key={i} type="button" onClick={() => { setQuery(s); setShowSugerencias(false); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 border-b border-gray-50 last:border-0 uppercase">{s}</button>
                ))}
              </div>
            )}
            
            <button type="submit" disabled={loading} className="bg-[#1d63b8] hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg transition-all active:scale-95 disabled:opacity-50">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Buscar
            </button>
        </div>
      </form>

      <div className="grid grid-cols-12 gap-6">
        
        {/* LADO IZQUIERDO: LISTA DE BL HOUSES */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                <div className="bg-gray-50/80 px-8 py-5 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <FileStack size={16} className="text-blue-500" /> BL Houses Encontrados ({blsResultantes.length})
                    </h2>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto max-h-[600px] custom-scrollbar">
                    {blsResultantes.length > 0 ? blsResultantes.map((bl: any) => (
                        <button 
                          key={bl.id} 
                          type="button"
                          onClick={() => { setBlSeleccionadoId(bl.id); setEquiposSeleccionados([]); }} 
                          className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${
                            blSeleccionadoId === bl.id 
                            ? 'border-blue-600 bg-blue-50 shadow-md translate-x-1' 
                            : 'border-transparent bg-gray-50 hover:border-gray-200'
                          }`}
                        >
                            <div className="flex items-center gap-4 flex-1">
                                <div className={`p-4 rounded-2xl shadow-sm ${blSeleccionadoId === bl.id ? 'bg-blue-600 text-white' : 'bg-white text-blue-500'}`}>
                                    <FileText size={24} />
                                </div>
                                <div className="space-y-1 overflow-hidden">
                                    <p className="text-sm font-black text-gray-800 tracking-tight flex items-center gap-2">
                                        {bl.codigo_bl}
                                        <span className="text-[8px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter">House</span>
                                    </p>
                                    <p className="text-[10px] font-bold text-gray-500 uppercase truncate flex items-center gap-1.5">
                                        <User size={12} className="text-gray-400" />
                                        {bl.consignatario?.nombre || 'SIN CONSIGNATARIO'}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <p className="text-[9px] text-gray-400 font-bold uppercase flex items-center gap-1.5">
                                            <Anchor size={12} /> {bl.master?.viaje?.naviera?.nombre}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            {blSeleccionadoId === bl.id ? <CheckCircle2 size={24} className="text-blue-600 ml-2" /> : <ChevronRight size={20} className="text-gray-300 ml-2" />}
                        </button>
                    )) : (
                        <div className="py-24 text-center opacity-30 flex flex-col items-center">
                            <Search size={60} strokeWidth={1} className="text-gray-200 mb-4" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Ingrese filtros y busque</p>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* LADO DERECHO: EQUIPOS DEL HOUSE */}
        <div className="col-span-12 lg:col-span-7">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden min-h-[550px] flex flex-col">
                <div className="bg-[#1d63b8] px-8 py-6 flex items-center justify-between text-white">
                    <div className="flex items-center gap-3">
                        <ClipboardCheck size={22} />
                        <div>
                            <h2 className="text-sm font-black uppercase tracking-widest">Equipos del House</h2>
                            {currentBl && <p className="text-[10px] opacity-70 font-bold uppercase mt-0.5 tracking-widest">{currentBl.codigo_bl}</p>}
                        </div>
                    </div>
                    {equiposSeleccionados.length > 0 && (
                      <span className="bg-white/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                          {equiposSeleccionados.length} Seleccionados
                      </span>
                    )}
                </div>

                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar max-h-[400px]">
                    {currentBl ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {currentBl.equipos?.map((eq: any) => (
                                <div 
                                  key={eq.id} 
                                  onClick={() => toggleEquipo(eq.id)} 
                                  className={`cursor-pointer group flex items-center justify-between p-6 rounded-2xl border-2 transition-all duration-300 ${
                                    equiposSeleccionados.includes(eq.id) 
                                    ? 'border-blue-600 bg-blue-50 shadow-lg translate-y-[-2px]' 
                                    : 'border-gray-100 bg-white hover:border-blue-200'
                                  }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl shadow-sm ${equiposSeleccionados.includes(eq.id) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                            <Package size={24} />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-black text-gray-800 uppercase tracking-tight">{eq.codigo_equipo || eq.codigoEquipo}</p>
                                            <p className="text-[10px] font-black text-blue-500/80 uppercase flex items-center gap-1.5">
                                                <Briefcase size={12} /> {eq.tipo_equipo?.siglas || eq.tipoEquipo?.siglas || 'S/T'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                      equiposSeleccionados.includes(eq.id) ? 'bg-blue-600 border-blue-600 shadow-md' : 'border-gray-200 bg-white'
                                    }`}>
                                      {equiposSeleccionados.includes(eq.id) && <CheckCircle2 size={16} className="text-white" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                            <Package size={100} strokeWidth={1} className="text-gray-200" />
                            <p className="text-[10px] font-black uppercase mt-4">Seleccione un BL para ver equipos</p>
                        </div>
                    )}
                </div>

                <div className="p-8 bg-gray-50/80 border-t border-gray-100 flex justify-center">
                    <button
                        type="button"
                        onClick={handlePreliquidar}
                        disabled={equiposSeleccionados.length === 0}
                        className="w-auto px-12 py-4 bg-[#1d63b8] text-white rounded-2xl shadow-xl shadow-blue-200 text-sm font-black uppercase tracking-widest hover:bg-blue-700 disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center gap-3 active:scale-95 border-b-4 border-blue-900 active:border-b-0 active:translate-y-1"
                    >
                        Preliquidar ({equiposSeleccionados.length}) 
                        <ArrowRight size={20} className="animate-in slide-in-from-left-2" />
                    </button>
                </div>
            </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  )
}