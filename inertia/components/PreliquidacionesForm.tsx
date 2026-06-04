import { useState } from 'react'
import { router } from '@inertiajs/react'
import { 
  FileText, DollarSign, ClipboardList, Truck, 
  Check, Package, ArrowRight, Clock, Plus, Trash2, X, Save
} from 'lucide-react'

export default function PreliquidacionesForm({ house, equipos, tiposSeleccionados, gastosBl, fechaHasta }: any) {
  const [gastosBlSeleccionados, setGastosBlSeleccionados] = useState<number[]>([])
  const [gastosEqSeleccionados, setGastosEqSeleccionados] = useState<string[]>([]) 

  // --- ESTADOS PARA CARGOS Y AJUSTES EXTRA ---
  const [extrasBl, setExtrasBl] = useState<{ concepto: string, monto: number }[]>([])
  const [extrasEq, setExtrasEq] = useState<{ concepto: string, monto: number, tipo: string }[]>([])
  const [ajustesDemora, setAjustesDemora] = useState<{ concepto: string, monto: number }[]>([])

  // --- ESTADOS PARA LOS MODALES ---
  const [modalBl, setModalBl] = useState(false)
  const [modalEq, setModalEq] = useState({ show: false, tipo: '' })
  const [modalDemora, setModalDemora] = useState(false)
  
  // Estados temporales para las filas del modal
  const [filasTmp, setFilasTmp] = useState<{ concepto: string, monto: string }[]>([{ concepto: '', monto: '' }])

  // --- FUNCIONES DEL MODAL ---
  const agregarFilaTmp = () => setFilasTmp([...filasTmp, { concepto: '', monto: '' }])
  
  const actualizarFilaTmp = (index: number, campo: string, valor: string) => {
    const nuevas = [...filasTmp]
    nuevas[index] = { ...nuevas[index], [campo]: valor }
    setFilasTmp(nuevas)
  }

  const eliminarFilaTmp = (index: number) => {
    if (filasTmp.length > 1) setFilasTmp(filasTmp.filter((_, i) => i !== index))
  }

  const guardarExtrasBl = () => {
    const validas = filasTmp.filter(f => f.concepto.trim() !== '' && f.monto !== '')
    setExtrasBl([...extrasBl, ...validas.map(f => ({ concepto: f.concepto, monto: parseFloat(f.monto) }))])
    setModalBl(false)
    setFilasTmp([{ concepto: '', monto: '' }])
  }

  const guardarExtrasEq = () => {
    const validas = filasTmp.filter(f => f.concepto.trim() !== '' && f.monto !== '')
    setExtrasEq([...extrasEq, ...validas.map(f => ({ 
      concepto: f.concepto, 
      monto: parseFloat(f.monto), 
      tipo: modalEq.tipo 
    }))])
    setModalEq({ show: false, tipo: '' })
    setFilasTmp([{ concepto: '', monto: '' }])
  }

  const guardarAjustesDemora = () => {
    const validas = filasTmp.filter(f => f.concepto.trim() !== '' && f.monto !== '')
    setAjustesDemora([...ajustesDemora, ...validas.map(f => ({ concepto: f.concepto, monto: parseFloat(f.monto) }))])
    setModalDemora(false)
    setFilasTmp([{ concepto: '', monto: '' }])
  }

  // --- LÓGICA DE SIEMPRE ---
  const toggleGastoBl = (id: number) => {
    setGastosBlSeleccionados(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const toggleGastoEq = (gastoId: number, tipo: string) => {
    const key = `${gastoId}-${tipo}`
    setGastosEqSeleccionados(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key])
  }

  const removeExtraBl = (index: number) => setExtrasBl(extrasBl.filter((_, i) => i !== index))
  const removeExtraEq = (index: number) => setExtrasEq(extrasEq.filter((_, i) => i !== index))
  const removeAjusteDemora = (index: number) => setAjustesDemora(ajustesDemora.filter((_, i) => i !== index))

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '---'
    const [year, month, day] = dateStr.split('T')[0].split('-')
    return `${day}/${month}/${year}`
  }

  const calcularDemoraAutomatica = (eq: any) => {
    const atraqueStr = house.fechaAtraque
    const diasLibres = Number(eq.reglas[0]?.diasLibres || 0)
    const diaInicioOffset = Number(house.contrato?.diaInicio || 0) 
    if (!atraqueStr || !fechaHasta) return { desde: '---', hasta: '---', diasPasados: 0, diasDemora: 0, monto: 0, tarifa: '---', diasLibres: 0 }
    const fAtraque = new Date(atraqueStr + 'T00:00:00')
    const fHasta = new Date(fechaHasta + 'T00:00:00')
    const diffMilli = fHasta.getTime() - fAtraque.getTime()
    const diasEstadiaTotal = Math.max(0, Math.ceil(diffMilli / (1000 * 60 * 60 * 24)) + (diaInicioOffset === -1 ? 1 : 0))
    const diasDemora = Math.max(0, diasEstadiaTotal - diasLibres)
    const fDesde = new Date(fAtraque)
    fDesde.setDate(fAtraque.getDate() + diasLibres + (diaInicioOffset === -1 ? 0 : 1))
    let montoTotal = 0
    if (diasDemora > 0) {
      for (let i = 1; i <= diasDemora; i++) {
        const regla = eq.reglas.find((r: any) => {
          const [min, max] = r.intervalo.split('-').map(Number)
          return i >= min && i <= (max || 999)
        })
        montoTotal += Number(regla?.montoDemoraDiaria || 0)
      }
    }
    return { 
      desde: fDesde.toLocaleDateString('es-VE'), hasta: formatDate(fechaHasta),
      diasPasados: diasEstadiaTotal, diasDemora, monto: montoTotal, 
      tarifa: eq.reglas.map((r: any) => `${r.intervalo}: $${Number(r.montoDemoraDiaria).toFixed(0)}`).join(' / '),
      diasLibres: diasLibres
    }
  }

  const handleGenerar = () => {
    const demorasProcesadas = equipos.map((eq: any) => ({ equipo: eq.codigoEquipo, ...calcularDemoraAutomatica(eq) }))
    const segurosProcesados = equipos.map((eq: any) => ({ equipo: eq.codigoEquipo, tipo: eq.tipoEquipo?.siglas, monto: Number(eq.reglas[0]?.montoSeguro || 0) }))

    const gBlFinales = [
      ...gastosBl.filter((g: any) => gastosBlSeleccionados.includes(g.id)).map((g: any) => ({ concepto: g.concepto, monto: g.monto })),
      ...extrasBl
    ]

    const gEqProcesados = [
      ...tiposSeleccionados.flatMap((tipo: string) => {
          const eqDeEsteTipo = equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === tipo)
          const condicion = eqDeEsteTipo[0]?.reglas[0]
          return condicion?.grupoGasto?.detalles
              .filter((g: any) => gastosEqSeleccionados.includes(`${g.id}-${tipo}`))
              .map((g: any) => ({ concepto: g.concepto, tipo: tipo, cantidad: eqDeEsteTipo.length, montoTotal: g.monto * eqDeEsteTipo.length })) || []
      }),
      ...extrasEq.map(ex => ({
        concepto: ex.concepto, tipo: ex.tipo,
        cantidad: equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === ex.tipo).length,
        montoTotal: ex.monto * equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === ex.tipo).length
      }))
    ]

    router.post('/dashboard/preliqui/procesar', {
        houseId: house.id, equiposIds: equipos.map((e: any) => e.id),
        gastosBlFinales: gBlFinales, gastosEqProcesados: gEqProcesados,
        demorasProcesadas, segurosProcesados, fechaHasta,
        ajustesDemora // ENVIAMOS EL AJUSTE AL CONTROLADOR
    })
  }

  const valueStrong = "text-slate-900 font-black uppercase text-[12px]"

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24 animate-in fade-in duration-700">
      
      {/* 01. DATOS */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-blue-600 p-2 rounded-xl text-white"><FileText size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Datos Generales</h2>
        </div>
        <div className="space-y-4 font-mono text-[12px]">
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <div className="flex gap-2"><span className="text-slate-400 font-bold">Consolidador:</span><span className={valueStrong}>{house.consolidador?.nombre}</span></div>
            <div className="flex gap-1"><span className="text-slate-400 font-bold">RIF:</span><span className={valueStrong}>{house.consolidador?.tipoPersona}-{house.consolidador?.rif}</span></div>
          </div>
          <div className="flex justify-between items-center border-b border-slate-50 pb-2">
            <div className="flex gap-2"><span className="text-slate-400 font-bold">Consignatario:</span><span className={valueStrong}>{house.consignatario?.nombre}</span></div>
            <div className="flex gap-1"><span className="text-slate-400 font-bold">RIF:</span><span className={valueStrong}>{house.consignatario?.tipoPersona}-{house.consignatario?.rif}</span></div>
          </div>
          <div className="grid grid-cols-3 pt-2">
            <div><span className="text-slate-400 font-bold mr-2">Naviera:</span><span className={valueStrong}>{house.master?.viaje?.naviera?.nombre}</span></div>
            <div className="text-center"><span className="text-slate-400 font-bold mr-2">BL:</span><span className={valueStrong}>{house.codigoBl}</span></div>
            <div className="text-right"><span className="text-slate-400 font-bold mr-2">Atraque:</span><span className={valueStrong}>{formatDate(house.fechaAtraque)}</span></div>
          </div>
        </div>
      </div>

      {/* 02. DEMORA */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-slate-50 pb-4 mb-6">
            <div className="flex items-center gap-3">
                <div className="bg-red-600 p-2 rounded-xl text-white"><Clock size={18}/></div>
                <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Cálculo de Demora</h2>
            </div>
            <button onClick={() => setModalDemora(true)} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-black transition-all shadow-lg active:scale-95">
                <Plus size={14}/> Ajuste / Descuento
            </button>
        </div>
        <table className="w-full text-left font-mono text-[11px]">
          <thead className="bg-slate-900 text-white uppercase font-black">
            <tr><th className="px-6 py-4">Equipo</th><th className="px-4 py-4 text-center">Libres</th><th className="px-4 py-4 text-center">Desde</th><th className="px-4 py-4 text-center">Hasta</th><th className="px-4 py-4 text-center">Días</th><th className="px-4 py-4 text-center">Demora</th><th className="px-4 py-4 text-center">Tarifa ($)</th><th className="px-6 py-4 text-right">Monto</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {equipos.map((eq: any) => {
              const res = calcularDemoraAutomatica(eq)
              return (
                <tr key={eq.id} className="hover:bg-slate-50 font-black text-slate-900">
                  <td className="px-6 py-5">{eq.codigoEquipo} <span className="text-blue-600 ml-2">[{eq.tipoEquipo?.siglas}]</span></td>
                  <td className="px-4 py-5 text-center text-emerald-600">{eq.reglas[0]?.diasLibres}</td>
                  <td className="px-4 py-5 text-center">{res.desde}</td>
                  <td className="px-4 py-5 text-center">{res.hasta}</td>
                  <td className="px-4 py-5 text-center">{res.diasPasados}</td>
                  <td className="px-4 py-5 text-center">
                    <span className={`px-3 py-1 rounded-full text-white ${res.diasDemora > 0 ? 'bg-red-600' : 'bg-slate-200 text-slate-400'}`}>{res.diasDemora}</span>
                  </td>
                  <td className="px-4 py-5 text-center text-[10px] leading-tight text-slate-500">
                      {res.tarifa}
                  </td>
                  <td className="px-6 py-5 text-right">$ {res.monto.toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                </tr>
              )
            })}
            {ajustesDemora.map((ajuste, i) => (
              <tr key={`ajuste-${i}`} className="bg-red-50/30 text-rose-600 border-t-2 border-red-100">
                  <td colSpan={7} className="px-6 py-4 text-right flex items-center justify-end gap-3 font-black uppercase text-[10px]">
                      <button onClick={() => removeAjusteDemora(i)} className="hover:bg-rose-100 p-1 rounded-full text-rose-500 transition-all"><Trash2 size={14}/></button>
                      {ajuste.concepto}
                  </td>
                  <td className="px-6 py-4 text-right font-black">$ {ajuste.monto > 0 ? `+${ajuste.monto.toFixed(2)}` : ajuste.monto.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 04. GASTOS POR BL */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center justify-between border-b-2 border-slate-50 pb-4 mb-6">
            <div className="flex items-center gap-3">
                <div className="bg-amber-500 p-2 rounded-xl text-white"><ClipboardList size={18}/></div>
                <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Gastos por BL</h2>
            </div>
            <button onClick={() => setModalBl(true)} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-black transition-all shadow-lg active:scale-95">
                <Plus size={14}/> Agregar Cargos Extra
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gastosBl.map((g: any) => (
            <div key={g.id} onClick={() => toggleGastoBl(g.id)} className={`flex items-center justify-between p-6 rounded-3xl border-2 transition-all cursor-pointer ${gastosBlSeleccionados.includes(g.id) ? 'border-[#1d63b8] bg-blue-50/50 shadow-md' : 'border-slate-100 bg-white hover:border-blue-200'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${gastosBlSeleccionados.includes(g.id) ? 'bg-[#1d63b8] border-[#1d63b8]' : 'border-slate-300'}`}>
                  {gastosBlSeleccionados.includes(g.id) && <Check size={14} className="text-white" strokeWidth={4} />}
                </div>
                <p className="text-[10px] font-black text-slate-700 uppercase">{g.concepto}</p>
              </div>
              <p className="text-sm font-black text-slate-900">$ {Number(g.monto).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
            </div>
          ))}
          {extrasBl.map((ex, i) => (
            <div key={`ex-${i}`} className="flex items-center justify-between p-6 rounded-3xl border-2 border-emerald-200 bg-emerald-50/30 animate-in zoom-in-95 duration-300">
              <div className="flex items-center gap-4">
                <button onClick={() => removeExtraBl(i)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-all"><Trash2 size={16}/></button>
                <p className="text-[10px] font-black text-emerald-800 uppercase">{ex.concepto} <span className="ml-2 text-[8px] bg-emerald-200 px-2 py-0.5 rounded-full text-emerald-700">MANUAL</span></p>
              </div>
              <p className="text-sm font-black text-emerald-900">$ {ex.monto.toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 05. GASTOS POR EQUIPO */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-purple-600 p-2 rounded-xl text-white"><Truck size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Gastos por Equipo</h2>
        </div>
        <div className="space-y-12">
          {tiposSeleccionados.map((tipo: string) => {
            const eqDeEsteTipo = equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === tipo)
            const condicion = eqDeEsteTipo[0]?.reglas[0]
            const cantidad = eqDeEsteTipo.length
            return (
              <div key={tipo} className="space-y-5">
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2 px-5 py-2 bg-blue-50 border border-blue-100 rounded-full w-fit">
                        <Package size={14} className="text-blue-600"/><span className="text-[10px] font-black text-blue-700 uppercase tracking-widest">{tipo} — CANT: {cantidad}</span>
                    </div>
                    <button onClick={() => setModalEq({ show: true, tipo: tipo })} className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-2xl text-[9px] font-black uppercase hover:bg-purple-100 transition-all border border-purple-200">
                        <Plus size={12}/> Extra para {tipo}
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {condicion?.grupoGasto?.detalles.map((g: any) => {
                    const key = `${g.id}-${tipo}`;
                    return (
                      <div key={key} onClick={() => toggleGastoEq(g.id, tipo)} className={`flex items-center justify-between p-5 rounded-3xl border-2 transition-all cursor-pointer ${gastosEqSeleccionados.includes(key) ? 'border-[#1d63b8] bg-blue-50/50 shadow-md' : 'border-slate-100 bg-white hover:border-blue-200'}`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center ${gastosEqSeleccionados.includes(key) ? 'bg-[#1d63b8] border-[#1d63b8]' : 'border-slate-300'}`}>
                                {gastosEqSeleccionados.includes(key) && <Check size={12} className="text-white" strokeWidth={4} />}
                            </div>
                            <p className="text-[10px] font-black text-slate-700 uppercase">{g.concepto}</p>
                        </div>
                        <p className="text-xs font-black text-slate-900">$ {Number(g.monto * cantidad).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                      </div>
                    )
                  })}
                  {extrasEq.filter(ex => ex.tipo === tipo).map((ex, i) => (
                    <div key={`exeq-${i}`} className="flex items-center justify-between p-5 rounded-3xl border-2 border-emerald-200 bg-emerald-50/30 animate-in slide-in-from-right-4 duration-300">
                        <div className="flex items-center gap-4">
                            <button onClick={() => removeExtraEq(extrasEq.indexOf(ex))} className="text-red-500 hover:bg-red-50 p-1.5 rounded-full"><Trash2 size={14}/></button>
                            <p className="text-[10px] font-black text-emerald-800 uppercase">{ex.concepto} <span className="ml-2 text-[7px] bg-emerald-200 px-2 py-0.5 rounded-full font-black text-emerald-700">EXTRA</span></p>
                        </div>
                        <p className="text-xs font-black text-emerald-900">$ {Number(ex.monto * cantidad).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex justify-center pt-10">
          <button onClick={handleGenerar} className="px-16 py-6 bg-[#1d63b8] text-white rounded-[2.5rem] shadow-2xl shadow-blue-200 font-black text-xs uppercase tracking-[0.3em] flex items-center gap-4 hover:bg-blue-700 transition-all border-b-4 border-blue-900 active:border-b-0 active:translate-y-1">
              Generar Preliquidación Final <ArrowRight size={20}/>
          </button>
      </div>

      {/* --- MODAL PARA CARGOS EXTRA Y DEMORA --- */}
      {(modalBl || modalEq.show || modalDemora) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-300">
                <div className={`${modalDemora ? 'bg-red-600' : 'bg-[#1d63b8]'} p-8 text-white flex justify-between items-center`}>
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-xl"><Plus size={20}/></div>
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-widest">{modalDemora ? 'Ajuste en Demora' : 'Añadir Cargos Extraordinarios'}</h3>
                            <p className="text-[10px] font-bold text-white/70 uppercase mt-1">
                                {modalBl ? "Gastos aplicables a todo el BL" : modalEq.show ? `Gastos aplicables a equipos ${modalEq.tipo}` : "Use el signo (-) para descuentos y (+) para recargos"}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => { setModalBl(false); setModalEq({ show: false, tipo: '' }); setModalDemora(false); setFilasTmp([{ concepto: '', monto: '' }]); }} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20}/></button>
                </div>
                
                <div className="p-8 max-h-[50vh] overflow-y-auto custom-scrollbar space-y-4">
                    {filasTmp.map((fila, idx) => (
                        <div key={idx} className="flex gap-4 items-center animate-in slide-in-from-bottom-2 duration-300">
                            <div className="flex-1 bg-slate-50 p-1 rounded-2xl border border-slate-100 flex items-center px-4">
                                <FileText size={16} className="text-slate-300 mr-3"/>
                                <input 
                                    type="text" 
                                    placeholder={modalDemora ? "Razón del ajuste..." : "Concepto del gasto..."}
                                    className="w-full bg-transparent py-3 text-xs font-black uppercase text-slate-700 outline-none"
                                    value={fila.concepto}
                                    onChange={(e) => actualizarFilaTmp(idx, 'concepto', e.target.value)}
                                />
                            </div>
                            <div className="w-40 bg-slate-50 p-1 rounded-2xl border border-slate-100 flex items-center px-4">
                                <DollarSign size={16} className={modalDemora ? "text-red-500 mr-2" : "text-emerald-500 mr-2"}/>
                                <input 
                                    type="number" 
                                    placeholder="Monto" 
                                    className="w-full bg-transparent py-3 text-xs font-black text-slate-700 outline-none"
                                    value={fila.monto}
                                    onChange={(e) => actualizarFilaTmp(idx, 'monto', e.target.value)}
                                />
                            </div>
                            <button onClick={() => eliminarFilaTmp(idx)} className="p-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                        </div>
                    ))}
                </div>

                <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                    <button onClick={agregarFilaTmp} className="flex items-center gap-2 px-6 py-3 border-2 border-slate-200 text-slate-500 rounded-2xl text-[10px] font-black uppercase hover:bg-white hover:text-[#1d63b8] hover:border-[#1d63b8] transition-all">
                        <Plus size={14}/> Añadir otra fila
                    </button>
                    <button onClick={modalBl ? guardarExtrasBl : modalEq.show ? guardarExtrasEq : guardarAjustesDemora} className={`flex items-center gap-3 px-10 py-4 ${modalDemora ? 'bg-red-600 hover:bg-red-700' : 'bg-[#1d63b8] hover:bg-blue-700'} text-white rounded-2xl text-[11px] font-black uppercase shadow-xl transition-all active:scale-95`}>
                        <Save size={16}/> Confirmar y Aplicar
                    </button>
                </div>
            </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      `}</style>
    </div>
  )
}