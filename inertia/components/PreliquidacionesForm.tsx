import { useState } from 'react'
import { router } from '@inertiajs/react' // NUEVO: Importamos el router
import { 
  FileText, ShieldCheck, ClipboardList, Truck, 
  Check, Package, ArrowRight, Clock
} from 'lucide-react'

export default function PreliquidacionesForm({ house, equipos, tiposSeleccionados, gastosBl, fechaHasta }: any) {
  const [gastosBlSeleccionados, setGastosBlSeleccionados] = useState<number[]>([])
  const [gastosEqSeleccionados, setGastosEqSeleccionados] = useState<string[]>([]) 

  const toggleGastoBl = (id: number) => {
    setGastosBlSeleccionados(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const toggleGastoEq = (gastoId: number, tipo: string) => {
    const key = `${gastoId}-${tipo}`
    setGastosEqSeleccionados(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key])
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '---'
    const [year, month, day] = dateStr.split('T')[0].split('-')
    return `${day}/${month}/${year}`
  }

  // --- MOTOR DE DEMORA AUTOMÁTICO (LÓGICA DE INTERVALO DESDE COBRO) ---
  const calcularDemoraAutomatica = (eq: any) => {
    const atraqueStr = house.fechaAtraque
    const diasLibres = Number(eq.reglas[0]?.diasLibres || 0)
    const diaInicioOffset = Number(house.contrato?.diaInicio || 0) 
    
    if (!atraqueStr || !fechaHasta) return { desde: '---', hasta: '---', diasPasados: 0, diasDemora: 0, monto: 0, tarifa: '---' }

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
      desde: fDesde.toLocaleDateString('es-VE'), 
      hasta: formatDate(fechaHasta),
      diasPasados: diasEstadiaTotal, 
      diasDemora, 
      monto: montoTotal, 
      tarifa: eq.reglas.map((r: any) => `${r.intervalo}: $${Number(r.montoDemoraDiaria).toFixed(0)}`).join(' / ')
    }
  }

  // --- NUEVA FUNCIÓN: PROCESAR Y NAVEGAR ---
  const handleGenerar = () => {
    // 1. Capturamos las demoras calculadas de todos los equipos
    const demorasProcesadas = equipos.map((eq: any) => {
        const res = calcularDemoraAutomatica(eq)
        return { equipo: eq.codigoEquipo, ...res }
    })

    // 2. Capturamos los seguros
    const segurosProcesados = equipos.map((eq: any) => ({
        equipo: eq.codigoEquipo,
        tipo: eq.tipoEquipo?.siglas,
        monto: Number(eq.reglas[0]?.montoSeguro || 0)
    }))

    // 3. Formateamos los gastos por equipo seleccionados
    const gEqProcesados = tiposSeleccionados.flatMap((tipo: string) => {
        const eqDeEsteTipo = equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === tipo)
        const condicion = eqDeEsteTipo[0]?.reglas[0]
        return condicion?.grupoGasto?.detalles
            .filter((g: any) => gastosEqSeleccionados.includes(`${g.id}-${tipo}`))
            .map((g: any) => ({
                concepto: g.concepto,
                tipo: tipo,
                cantidad: eqDeEsteTipo.length,
                montoTotal: g.monto * eqDeEsteTipo.length
            })) || []
    })

    // 4. Enviamos al controlador vía POST
    router.post('/dashboard/preliqui/procesar', {
        houseId: house.id,
        equiposIds: equipos.map((e: any) => e.id),
        gastosBlIds: gastosBlSeleccionados,
        gastosEqProcesados: gEqProcesados,
        demorasProcesadas: demorasProcesadas,
        segurosProcesados: segurosProcesados,
        fechaHasta: fechaHasta
    })
  }

  const formatViaje = () => {
    const buque = house.master?.viaje?.buque?.nombre || '';
    const codigo = house.master?.viaje?.codigo || '';
    const separador = codigo.toUpperCase().startsWith('V/') ? ' ' : ' V/';
    return `${buque}${separador}${codigo}`;
  }

  const valueStrong = "text-slate-900 font-black uppercase text-[12px]"

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24">
      
      {/* 01. DATOS DE PRELIQUIDACIÓN */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-blue-600 p-2 rounded-xl text-white"><FileText size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Datos</h2>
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
          <div className="flex border-b border-slate-50 pb-2">
            <div className="flex gap-2"><span className="text-slate-400 font-bold">Naviera:</span><span className={valueStrong}>{house.master?.viaje?.naviera?.nombre}</span></div>
          </div>
          <div className="grid grid-cols-12 pt-2">
            <div className="col-span-3 flex gap-2"><span className="text-slate-400 font-bold">BL:</span><span className={valueStrong}>{house.codigoBl}</span></div>
            <div className="col-span-5 flex gap-2 justify-center"><span className="text-slate-400 font-bold">Viaje:</span><span className={valueStrong}>{formatViaje()}</span></div>
            <div className="col-span-4 flex gap-2 justify-end"><span className="text-slate-400 font-bold">Atraque:</span><span className={valueStrong}>{formatDate(house.fechaAtraque)}</span></div>
          </div>
        </div>
      </div>

      {/* 02. SECCIÓN DE DEMORA */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-red-600 p-2 rounded-xl text-white"><Clock size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Demora</h2>
        </div>
        <div className="overflow-hidden rounded-3xl border border-slate-200">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-slate-900 text-white uppercase tracking-tighter">
              <tr>
                <th className="px-6 py-4">Equipo / Tipo</th>
                <th className="px-4 py-4 text-center">Días Libres</th>
                <th className="px-4 py-4 text-center">Desde</th>
                <th className="px-4 py-4 text-center">Hasta</th>
                <th className="px-4 py-4 text-center">Días Pasados</th>
                <th className="px-4 py-4 text-center">Días Demora</th>
                <th className="px-4 py-4 text-center">Tarifa ($)</th>
                <th className="px-6 py-4 text-right">Monto ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {equipos.map((eq: any) => {
                const res = calcularDemoraAutomatica(eq)
                return (
                  <tr key={eq.id} className="hover:bg-slate-50 transition-colors text-slate-900 font-black">
                    <td className="px-6 py-5">
                        <p className="text-[12px]">{eq.codigoEquipo}</p>
                        <p className="text-[10px] text-blue-600 uppercase">{eq.tipoEquipo?.siglas}</p>
                    </td>
                    <td className="px-4 py-5 text-center text-emerald-600 text-[13px]">{eq.reglas[0]?.diasLibres}</td>
                    <td className="px-4 py-5 text-center">{res.desde}</td>
                    <td className="px-4 py-5 text-center">{res.hasta}</td>
                    <td className="px-4 py-5 text-center text-[13px]">{res.diasPasados}</td>
                    <td className="px-4 py-5 text-center">
                        <span className={`px-3 py-1 rounded-full font-black text-[12px] ${res.diasDemora > 0 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                            {res.diasDemora}
                        </span>
                    </td>
                    <td className="px-4 py-5 text-center text-[10px] font-bold text-slate-500 leading-tight whitespace-pre-line">{res.tarifa}</td>
                    <td className="px-6 py-5 text-right text-[14px]">
                        $ {res.monto.toLocaleString('en-US', {minimumFractionDigits: 2})}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 03. CERTIFICADOS DE SEGURO */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-emerald-500 p-2 rounded-xl text-white"><ShieldCheck size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Certificados de Seguro</h2>
        </div>
        <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr><th className="px-6 py-4 text-slate-400">Equipo</th><th className="px-6 py-4 text-slate-400">Tipo</th><th className="px-6 py-4 text-right text-slate-400">Prima ($) (E)</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-900 font-black">
              {equipos.map((eq: any) => (
                <tr key={eq.id}>
                  <td className="px-6 py-4">{eq.codigoEquipo}</td>
                  <td className="px-6 py-4 text-blue-600 uppercase">{eq.tipoEquipo?.siglas}</td>
                  <td className="px-6 py-4 text-right">$ {Number(eq.reglas[0]?.montoSeguro || 0).toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                </tr>
              ))}
            </tbody>
        </table>
      </div>

      {/* 04. GASTOS POR BL */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-amber-500 p-2 rounded-xl text-white"><ClipboardList size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Gastos por BL</h2>
        </div>
        <div className="space-y-3">
          {gastosBl.map((g: any) => (
            <div key={g.id} onClick={() => toggleGastoBl(g.id)} className={`flex items-center justify-between p-6 rounded-3xl border-2 transition-all cursor-pointer ${gastosBlSeleccionados.includes(g.id) ? 'border-blue-600 bg-blue-50/50 shadow-md' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${gastosBlSeleccionados.includes(g.id) ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                  {gastosBlSeleccionados.includes(g.id) && <Check size={14} className="text-white" strokeWidth={4} />}
                </div>
                <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{g.concepto}</p>
              </div>
              <p className="text-sm font-black text-slate-900">$ {Number(g.monto).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 05. GASTOS POR TIPO DE EQUIPO */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-2 border-slate-100">
        <div className="flex items-center gap-3 border-b-2 border-slate-50 pb-4 mb-6">
            <div className="bg-purple-600 p-2 rounded-xl text-white"><Truck size={18}/></div>
            <h2 className="text-sm font-black uppercase text-slate-800 tracking-tighter">Gastos por Equipo</h2>
        </div>
        <div className="space-y-10">
          {tiposSeleccionados.map((tipo: string) => {
            const eqDeEsteTipo = equipos.filter((e: any) => (e.tipoEquipo?.siglas || e.tipo_equipo?.siglas) === tipo)
            const condicion = eqDeEsteTipo[0]?.reglas[0]
            const cantidad = eqDeEsteTipo.length
            return (
              <div key={tipo} className="space-y-4">
                <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full w-fit">
                  <Package size={14} className="text-blue-600"/><span className="text-[10px] font-black text-blue-700 uppercase tracking-widest">{tipo} (Cant: {cantidad})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {condicion?.grupoGasto?.detalles.map((g: any) => {
                    const key = `${g.id}-${tipo}`
                    return (
                      <div key={key} onClick={() => toggleGastoEq(g.id, tipo)} className={`flex items-center justify-between p-5 rounded-3xl border-2 transition-all cursor-pointer ${gastosEqSeleccionados.includes(key) ? 'border-blue-600 bg-blue-50/50 shadow-md' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${gastosEqSeleccionados.includes(key) ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                                {gastosEqSeleccionados.includes(key) && <Check size={12} className="text-white" strokeWidth={4} />}
                            </div>
                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-tighter">{g.concepto}</p>
                        </div>
                        <p className="text-xs font-black text-slate-900">$ {Number(g.monto * cantidad).toLocaleString('en-US', {minimumFractionDigits: 2})}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* BOTÓN FINAL CON ACCIÓN */}
      <div className="flex justify-center pt-4">
          <button 
            onClick={handleGenerar} // NUEVO: Llamamos a la función
            className="px-12 py-5 bg-[#1d63b8] text-white rounded-[2rem] shadow-2xl shadow-blue-200 font-black text-xs uppercase tracking-[0.2em] flex items-center gap-4 hover:bg-blue-700 transition-all border-b-4 border-blue-900 active:border-b-0 active:translate-y-1"
          >
              Generar Preliquidación <ArrowRight size={20}/>
          </button>
      </div>
    </div>
  )
}