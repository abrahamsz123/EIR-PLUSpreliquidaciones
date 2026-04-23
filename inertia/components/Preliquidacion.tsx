import { useState, useEffect } from 'react'
import axios from 'axios' // Usamos axios para guardar sin recargar la página
import { 
  FileText, Clock, ShieldCheck, ClipboardList, 
  Truck, Printer, ArrowLeft, DollarSign, Coins, TrendingUp, Save, CheckCircle2 
} from 'lucide-react'

export default function Preliquidacion({ house, demoras, seguros, gastosBl, gastosEq, calculos, fechaHasta, bcvRates }: any) {
  
  // --- A. ESTADO DE MONEDA Y TASA REAL ---
  const [moneda, setMoneda] = useState('Dolar')
  const [tasaActiva, setTasaActiva] = useState(0)

  // --- ESTADOS DE INCLUSIÓN POR SECCIÓN ---
  const [incDemora, setIncDemora] = useState(true)
  const [incSeguro, setIncSeguro] = useState(true)
  const [incGastosBl, setIncGastosBl] = useState(true)
  const [incGastosEq, setIncGastosEq] = useState(true)

  // --- ESTADOS PARA GUARDADO ---
  const [guardado, setGuardado] = useState(false) 
  const [infoGuardada, setInfoGuardada] = useState({ id: '', numero: '', status: '' })
  const [mensajeExito, setMensajeExito] = useState(false)

  // --- B. MOTOR DE CONVERSIÓN ---
  const convert = (montoUsd: number) => {
    let valorFinal = Number(montoUsd)
    let simbolo = '$'
    if (moneda === 'Bolivar') {
      valorFinal = montoUsd * (bcvRates?.usd || 1); simbolo = 'Bs'
    } else if (moneda === 'Euro') {
      const enBs = montoUsd * (bcvRates?.usd || 1)
      valorFinal = enBs / (bcvRates?.eur || 1); simbolo = '€'
    }
    return { texto: `${simbolo} ${valorFinal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, puro: valorFinal }
  }

  useEffect(() => {
    if (moneda === 'Bolivar') setTasaActiva(bcvRates?.usd || 0)
    else if (moneda === 'Euro') setTasaActiva(bcvRates?.eur || 0)
    else setTasaActiva(bcvRates?.usd || 0) // Por defecto mostramos la del Dólar
  }, [moneda, bcvRates])

  // --- C. MOTOR DE CÁLCULO DINÁMICO ---
  const tasaIvaRef = Number(calculos.tasaIva)
  const getTotalesActuales = () => {
    const dM = incDemora ? demoras.reduce((a:any, b:any) => a + Number(b.monto || 0), 0) : 0
    const sM = incSeguro ? seguros.reduce((a:any, b:any) => a + Number(b.monto || 0), 0) : 0
    const blM = incGastosBl ? gastosBl.reduce((a:any, b:any) => a + Number(b.monto || 0), 0) : 0
    const eqM = incGastosEq ? gastosEq.reduce((a:any, b:any) => a + Number(b.montoTotal || 0), 0) : 0

    const baseImponible = blM + eqM
    const montoExento = dM + sM
    const subTotal = baseImponible + montoExento
    const iva = baseImponible * tasaIvaRef
    const total = subTotal + iva

    return { baseImponible, montoExento, subTotal, iva, total }
  }

  const td = getTotalesActuales()

  // --- D. ESTILOS Y FECHAS ---
  const labelIva = `${(tasaIvaRef * 100).toFixed(0)}%`
  const labelClass = "text-[10px] font-black text-slate-400 uppercase tracking-widest block"
  const valueStrong = "text-slate-900 font-black uppercase text-[12px] block mt-1"
  const headerBlue = "bg-[#1d63b8] px-10 py-5 text-white flex items-center justify-between"

  const [timestampSolicitud] = useState(new Date())
  const visualSolicitud = timestampSolicitud.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' })

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '---'
    const [y, m, d] = dateStr.split('T')[0].split('-')
    return `${d}/${m}/${y}`
  }

  const formatViaje = () => {
    const buque = house.master?.viaje?.buque?.nombre || ''
    const codigo = house.master?.viaje?.codigo_viaje || house.master?.viaje?.codigo || ''
    return `${buque} ${codigo}`
  }

  const gastosAgrupados = (incGastosEq ? gastosEq : []).reduce((acc: any, g: any) => {
    if (!acc[g.tipo]) acc[g.tipo] = []
    acc[g.tipo].push(g); return acc
  }, {})

  // --- E. FUNCIÓN DE GUARDADO ---
  const handleGuardar = async () => {
    if (!window.confirm('¿Deseas guardar esta preliquidación con la selección actual?')) return

    try {
      const response = await axios.post('/dashboard/preliqui/guardar', {
        houseId: house.id,
        moneda,
        tasaBcv: bcvRates?.usd || 0,    // Se guardará en tasa_dolar
        tasaEurBcv: bcvRates?.eur || 0, // Se guardará en tasa_euro
        fechaHasta,
        incDemora, incSeguro, incGastosBl, incGastosEq,
        demorasFull: demoras,
        segurosFull: seguros,
        gastosBl: incGastosBl ? gastosBl : [],
        gastosEq: incGastosEq ? gastosEq : [],
        calculos: { ...td, tasaIva: tasaIvaRef }
      })

      if (response.data.success) {
        setInfoGuardada({ id: response.data.id, numero: response.data.numeroControl, status: response.data.status })
        setGuardado(true)
        setMensajeExito(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setTimeout(() => setMensajeExito(false), 10000)
      }
    } catch (error: any) {
      alert("Error al guardar: " + (error.response?.data?.message || error.message))
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in zoom-in-95 duration-500 pb-20 text-slate-900 font-black">
      
      {/* MENSAJE VERDE DE ÉXITO */}
      {mensajeExito && (
        <div className="bg-emerald-500 text-white p-6 rounded-[2.5rem] shadow-xl flex items-center gap-4 animate-in slide-in-from-top-10 duration-500 no-print">
          <CheckCircle2 size={32} className="animate-bounce" />
          <div>
            <p className="font-black uppercase text-xs tracking-widest">¡Éxito!</p>
            <p className="font-bold text-lg">Preliquidación número <span className="underline">{infoGuardada.numero}</span> guardada correctamente.</p>
          </div>
        </div>
      )}

      {/* SELECTORES SUPERIORES */}
      <div className="flex justify-end gap-4 no-print">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-40">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><Coins size={12}/> Moneda</div>
          <select value={moneda} onChange={(e) => setMoneda(e.target.value)} disabled={guardado} className="w-full px-4 py-2 text-sm font-black text-slate-700 bg-transparent outline-none cursor-pointer disabled:opacity-50">
            <option value="Dolar">Dolar ($)</option><option value="Bolivar">Bolivar (Bs)</option><option value="Euro">Euro (€)</option>
          </select>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-48">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><TrendingUp size={12}/> Tasa BCV del dia</div>
          <div className="px-4 py-2 text-sm font-black text-slate-900 text-center">{moneda === 'Dolar' ? '----' : `${tasaActiva.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs`}</div>
        </div>
      </div>

      {/* 01. PRELIQUIDACIÓN */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900">
        <div className={headerBlue}>
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg"><FileText size={20}/></div>
                <h1 className="text-sm font-black uppercase tracking-[0.3em]">
                    01. Preliquidacion {guardado && <span className="ml-4 text-emerald-300 font-black">#{infoGuardada.numero}</span>}
                </h1>
            </div>
            {guardado && (
                <div className="bg-white/20 px-6 py-2 rounded-full border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    Estado: {infoGuardada.status}
                </div>
            )}
        </div>
        <div className="p-10 grid grid-cols-12 gap-x-12 gap-y-8 font-mono">
          <div className="col-span-12 md:col-span-5 space-y-6 text-slate-900 font-black uppercase">
            <div><span className={labelClass}>Consolidador</span><span className={valueStrong}>{house.consolidador?.nombre || 'SIN DATOS'}</span></div>
            <div><span className={labelClass}>Consignatario</span><span className={valueStrong}>{house.consignatario?.nombre || 'SIN DATOS'}</span></div>
            <div><span className={labelClass}>Naviera</span><span className={valueStrong}>{house.master?.viaje?.naviera?.nombre}</span></div>
            <div><span className={labelClass}>BL</span><span className={valueStrong}>{house.codigo_bl || house.codigoBl}</span></div>
          </div>
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="invisible h-8">.</div><div className="invisible h-8">.</div>
            <div><span className={labelClass}>Viaje</span><span className={valueStrong}>{formatViaje()}</span></div>
            <div className="grid grid-cols-2 gap-4">
              <div><span className={labelClass}>F. Atraque</span><span className={valueStrong}>{formatDate(house.fecha_atraque || house.fechaAtraque)}</span></div>
              <div><span className={labelClass}>Nombre del contrato</span><span className={valueStrong}>{house.contrato?.nombreContrato || 'S/C'}</span></div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-3 space-y-6 text-right">
            <div><span className={labelClass}>RIF</span><span className={valueStrong}>{house.consolidador?.tipoPersona}-{house.consolidador?.rif}</span></div>
            <div><span className={labelClass}>RIF</span><span className={valueStrong}>{house.consignatario?.tipoPersona}-{house.consignatario?.rif}</span></div>
            <div><span className={labelClass}>Fecha de Solicitud</span><span className={valueStrong}>{visualSolicitud}</span></div>
            <div><span className={labelClass}>Fecha de Devolución</span><span className={valueStrong}>{formatDate(fechaHasta)}</span></div>
          </div>
        </div>
      </div>

      {/* 02. DEMORA */}
      {(!guardado || (guardado && incDemora)) && (
        <div className={`bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 ${!incDemora ? 'opacity-40 no-print' : ''}`}>
          <div className={headerBlue.replace('justify-between', '')}>
            <div className="flex items-center gap-4">
              {!guardado && <input type="checkbox" checked={incDemora} onChange={() => setIncDemora(!incDemora)} className="w-5 h-5 cursor-pointer no-print rounded-lg border-white/30" /> }
              <div className="flex items-center gap-3"><Clock size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">02. Demora</h1></div>
            </div>
          </div>
          {incDemora && (
            <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                  <thead className="bg-slate-900 text-white uppercase tracking-tighter font-black">
                      <tr><th className="px-6 py-4 text-center">Equipo / Tipo</th><th className="px-4 py-4 text-center">Libres</th><th className="px-4 py-4 text-center">Desde</th><th className="px-4 py-4 text-center">Hasta</th><th className="px-4 py-4 text-center">Días</th><th className="px-4 py-4 text-center">Demora</th><th className="px-4 py-4 text-center">Tarifa ($)</th><th className="px-6 py-4 text-right">Monto</th></tr>
                  </thead>
                  <tbody className="font-black text-slate-900">
                      {demoras.map((d: any, i: number) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-5"><div>{d.equipo}</div><div className="text-[9px] uppercase">{d.tipo}</div></td>
                              <td className="px-4 py-5 text-center">{d.diasLibres}</td>
                              <td className="px-4 py-5 text-center">{d.desde}</td>
                              <td className="px-4 py-5 text-center">{d.hasta}</td>
                              <td className="px-4 py-5 text-center">{d.diasPasados}</td>
                              <td className="px-4 py-5 text-center"><span className={`px-2 py-1 rounded-full ${d.diasDemora > 0 ? 'bg-red-600 text-white' : 'bg-slate-100'}`}>{d.diasDemora}</span></td>
                              <td className="px-4 py-5 text-center leading-tight">{d.tarifa}</td>
                              <td className="px-6 py-5 text-right">{convert(d.monto).texto}</td>
                          </tr>
                      ))}
                      <tr className="bg-slate-50/50"><td colSpan={7} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{convert(demoras.reduce((a:any, b:any) => a + Number(b.monto || 0), 0)).texto}</td></tr>
                  </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 03. SEGURO */}
      {(!guardado || (guardado && incSeguro)) && (
        <div className={`bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black ${!incSeguro ? 'opacity-40 no-print' : ''}`}>
          <div className={headerBlue.replace('justify-between', '')}>
            <div className="flex items-center gap-4">
              {!guardado && <input type="checkbox" checked={incSeguro} onChange={() => setIncSeguro(!incSeguro)} className="w-5 h-5 cursor-pointer no-print rounded-lg border-white/30" /> }
              <div className="flex items-center gap-3"><ShieldCheck size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">03. Seguro</h1></div>
            </div>
          </div>
          {incSeguro && (
            <div className="p-8">
                <table className="w-full text-left font-mono text-[11px] border-collapse"><thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4">Equipo</th><th className="px-6 py-4">Tipo</th><th className="px-6 py-4 text-right">Prima</th></tr></thead>
                <tbody>{seguros.map((s: any, i: number) => (<tr key={i} className="border-b border-slate-100"><td className="px-6 py-4">{s.equipo}</td><td className="px-6 py-4 uppercase">{s.tipo}</td><td className="px-6 py-4 text-right">{convert(s.monto).texto}</td></tr>))}
                <tr className="bg-slate-50/50"><td colSpan={2} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{convert(seguros.reduce((a:any, b:any) => a + Number(b.monto || 0), 0)).texto}</td></tr></tbody></table>
            </div>
          )}
        </div>
      )}

      {/* 04. GASTOS BL */}
      {(!guardado || (guardado && incGastosBl)) && (
        <div className={`bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black ${!incGastosBl ? 'opacity-40 no-print' : ''}`}>
          <div className={headerBlue.replace('justify-between', '')}>
            <div className="flex items-center gap-4">
              {!guardado && <input type="checkbox" checked={incGastosBl} onChange={() => setIncGastosBl(!incGastosBl)} className="w-5 h-5 cursor-pointer no-print rounded-lg border-white/30" /> }
              <div className="flex items-center gap-3"><ClipboardList size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">04. Gastos por BL</h1></div>
            </div>
          </div>
          {incGastosBl && (
            <div className="p-8">
                <table className="w-full text-left font-mono text-[11px] border-collapse"><thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-6 py-4 text-right">Monto Final</th></tr></thead>
                <tbody>{gastosBl.map((g: any, idx: number) => { const u = Number(g.monto); return (<tr key={idx} className="border-b border-slate-100"><td className="px-6 py-5 uppercase">{g.concepto}</td><td className="px-6 py-5 text-center">{convert(u).texto}</td><td className="px-6 py-5 text-center">{convert(u * tasaIvaRef).texto}</td><td className="px-6 py-5 text-right">{convert(u * (1 + tasaIvaRef)).texto}</td></tr>)})}
                <tr className="bg-slate-50/50"><td colSpan={3} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{convert(gastosBl.reduce((acc: number, g: any) => acc + (Number(g.monto) * (1 + tasaIvaRef)), 0)).texto}</td></tr></tbody></table>
            </div>
          )}
        </div>
      )}

      {/* 05. GASTOS EQUIPO */}
      {(!guardado || (guardado && incGastosEq)) && (
        <div className={`bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black ${!incGastosEq ? 'opacity-40 no-print' : ''}`}>
          <div className={headerBlue.replace('justify-between', '')}>
            <div className="flex items-center gap-4">
              {!guardado && <input type="checkbox" checked={incGastosEq} onChange={() => setIncGastosEq(!incGastosEq)} className="w-5 h-5 cursor-pointer no-print rounded-lg border-white/30" /> }
              <div className="flex items-center gap-3"><Truck size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">05. Gastos por Equipo</h1></div>
            </div>
          </div>
          {incGastosEq && (
            <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border border-slate-200 border-collapse">
                  <thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4 border-r">Tipo</th><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-4 py-4 text-center">Cant.</th><th className="px-6 py-4 text-right">Total</th></tr></thead>
                  <tbody>{Object.keys(gastosAgrupados).map((tipo) => { const items = gastosAgrupados[tipo]; return items.map((g: any, idx: number) => { const u = Number(g.montoTotal || 0) / Number(g.cantidad || 1); return (<tr key={idx} className="border-b border-slate-100">{idx === 0 && (<td rowSpan={items.length} className="px-6 py-5 border-r bg-slate-50/30 text-center font-black uppercase">{tipo}</td>)}<td className="px-6 py-5 uppercase">{g.concepto}</td><td className="px-6 py-5 text-center">{convert(u).texto}</td><td className="px-6 py-5 text-center">{convert(u * tasaIvaRef).texto}</td><td className="px-4 py-5 text-center">{g.cantidad}</td><td className="px-6 py-5 text-right">{convert((u * (1+tasaIvaRef)) * Number(g.cantidad)).texto}</td></tr>)})})}
                  <tr className="bg-slate-50/50"><td colSpan={5} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{convert(gastosEq.reduce((acc: number, g: any) => acc + (Number(g.montoTotal) * (1 + tasaIvaRef)), 0)).texto}</td></tr></tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 06. RESUMEN RECALCULADO (td) */}
      <div className="flex justify-end pt-4 font-black">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-900 overflow-hidden text-slate-900">
              <div className={headerBlue.replace('justify-between', '')}><DollarSign size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">Resumen</h1></div>
              <div className="p-8 space-y-4 font-mono text-[13px]">
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-slate-900">Base Imponible</span><span>{convert(td.baseImponible).texto}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-[11px] text-slate-900">Monto Exento (E)</span><span>{convert(td.montoExento).texto}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-slate-900">Sub-Total</span><span>{convert(td.subTotal).texto}</span></div>
                  <div className="flex justify-between border-b pb-2 text-slate-900 font-black tracking-tighter uppercase">IVA ({labelIva})<span>{convert(td.iva).texto}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-[11px] text-slate-900">Total Preliquidación</span><span>{convert(td.total).texto}</span></div>
                  <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center mt-6 border shadow-inner"><span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total a Pagar</span><span className="text-2xl font-black text-[#1d63b8]">{convert(td.total).texto}</span></div>
              </div>
          </div>
      </div>

      <div className="flex justify-center gap-6 pt-10 no-print pb-24">
          {!guardado && (
            <button onClick={() => window.history.back()} className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all"><ArrowLeft size={16}/> Volver a corregir</button>
          )}
          
          {!guardado ? (
            <button onClick={handleGuardar} className="px-12 py-4 bg-emerald-600 text-white rounded-2xl shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-emerald-700 transition-all active:scale-95 shadow-emerald-100"><Save size={18}/> Guardar Preliquidación</button>
          ) : (
            <button 
              onClick={() => window.open(`/dashboard/preliqui/pdf/${infoGuardada.id}`, '_blank')} 
              className="px-12 py-4 bg-slate-900 text-white rounded-2xl shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-black transition-all active:scale-95"
            >
              <Printer size={18}/> Imprimir Preliquidación Oficial
            </button>
          )}
      </div>
    </div>
  )
}