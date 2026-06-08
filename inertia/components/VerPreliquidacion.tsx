import { useState } from 'react'
import { router } from '@inertiajs/react'
import {
  FileText, Clock, ShieldCheck, ClipboardList,
  Truck, Printer, ArrowLeft, DollarSign, Tag, Lock, Edit2, Check, X, TrendingUp
} from 'lucide-react'

export default function VerPreliquidacion({
  house, demoras, seguros, gastosBl, gastosEq, calculos,
  fechaHasta, fechaSolicitud, bcvRates, numeroControl, status, monedaGuardada, id, ajustesDemora
}: any) {
 
  const [moneda] = useState(monedaGuardada || 'Dolar')
  const tasaHistorica = bcvRates?.usd || 0

  // --- LÓGICA DE EDICIÓN DE ESTADO ---
  const [editando, setEditando] = useState(false)
  const [nuevoStatus, setNuevoStatus] = useState(status)

  const handleGuardarStatus = () => {
    router.patch(`/dashboard/preliqui/actualizar-status/${id}`, {
      status: nuevoStatus
    }, {
      onSuccess: () => setEditando(false),
      preserveScroll: true
    })
  }

  const convert = (montoUsd: number) => {
    let valorFinal = Number(montoUsd)
    let simbolo = '$'
   
    if (moneda === 'Bolivar') {
      valorFinal = Math.round((montoUsd * (tasaHistorica || 1)) * 100) / 100
      simbolo = 'Bs'
    } else if (moneda === 'Euro') {
      // TRIANGULACIÓN: (Monto $ * Tasa USD) / Tasa EUR
      const enBs = Math.round((montoUsd * (tasaHistorica || 1)) * 100) / 100
      valorFinal = Math.round((enBs / (bcvRates?.eur || 1)) * 100) / 100
      simbolo = '€'
    } else {
      valorFinal = Math.round(montoUsd * 100) / 100
    }
   
    return {
      texto: `${simbolo} ${valorFinal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      puro: valorFinal
    }
  }

  const formatFechaBDD = (fechaStr: string) => {
    if (!fechaStr || fechaStr === '---') return '---'
    const soloFecha = fechaStr.split('T')[0]
    const [year, month, day] = soloFecha.split('-')
    return `${day}/${month}/${year}`
  }

  const formatViaje = () => {
    const buque = house.master?.viaje?.buque?.nombre || ''
    const codigo = house.master?.viaje?.codigo_viaje || house.master?.viaje?.codigo || ''
    return `${buque} ${codigo}`
  }

  const labelIva = `(${ (Number(calculos.tasaIva) * 100).toFixed(0) }%)`
  const labelClass = "text-[10px] font-black text-slate-400 uppercase tracking-widest block"
  const valueStrong = "text-slate-900 font-black uppercase text-[12px] block mt-1"
  const headerBlue = "bg-[#1d63b8] px-10 py-5 text-white flex items-center justify-between"
  const titleStyle = "text-sm font-black uppercase tracking-[0.3em]"

  const gastosAgrupados = gastosEq.reduce((acc: any, g: any) => {
    if (!acc[g.tipo]) acc[g.tipo] = []
    acc[g.tipo].push(g); return acc
  }, {})

  // --- VALIDACIONES DE VISIBILIDAD ---
  const tieneDemora = (demoras && demoras.some((d: any) => Number(d.monto) > 0 || Number(d.diasDemora) > 0)) || (ajustesDemora && ajustesDemora.length > 0)
  const tieneSeguro = seguros && seguros.some((s: any) => Number(s.monto) > 0)
  const tieneGastosBl = gastosBl && gastosBl.length > 0
  const tieneGastosEq = gastosEq && gastosEq.length > 0

  const tasaIvaRef = Number(calculos.tasaIva || 0)
  
  // 1. Recalcular IVA de Gastos BL (OJO: aquí la variable es g.monto)
  const totalBlIva = (gastosBl || []).reduce((acc: number, g: any) => {
    const unitario = convert(Number(g.monto || 0)).puro 
    const iva = Math.round((unitario * tasaIvaRef) * 100) / 100
    return acc + iva
  }, 0)

  // 2. Recalcular IVA de Gastos Equipo (OJO: aquí la variable es g.montoTotal)
  const totalEqIva = (gastosEq || []).reduce((acc: number, g: any) => {
    const cantidad = Number(g.cantidad || 1)
    const unitarioUsd = Number(g.montoTotal || 0) / cantidad
    const unitarioLocal = convert(unitarioUsd).puro
    const ivaLocal = Math.round((unitarioLocal * tasaIvaRef) * 100) / 100
    const localIvaRow = Math.round((ivaLocal * cantidad) * 100) / 100
    return acc + localIvaRow
  }, 0)

  // 3. Suma final exacta
  const ivaRecalculado = Math.round((totalBlIva + totalEqIva) * 100) / 100
  const subTotalLocal = convert(Number(calculos.subTotal || 0)).puro
  const totalRecalculado = Math.round((subTotalLocal + ivaRecalculado) * 100) / 100

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in zoom-in-95 duration-500 pb-20 text-slate-900 font-black">
     
      {/* SELECTORES BLOQUEADOS */}
      <div className="flex justify-end gap-4 no-print">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-40 opacity-80">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><Lock size={12}/> Moneda</div>
          <div className="px-4 py-2 text-sm font-black text-slate-700 text-center uppercase">{moneda}</div>
        </div>

        {/* CASILLA DE TASAS DINÁMICA CON N/A */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-auto min-w-[18rem] opacity-80">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2">
            <TrendingUp size={12}/> Tasas Aplicadas
          </div>
          <div className="px-6 py-2 text-[11px] font-black text-slate-900 text-center flex items-center justify-around gap-4">
            <div>
              USD: {bcvRates?.usd
                ? `${Number(bcvRates.usd).toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs`
                : 'N/A'
              }
            </div>
            <div className="text-slate-300 font-light">|</div>
            <div>
              EUR: {bcvRates?.eur
                ? `${Number(bcvRates.eur).toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs`
                : 'N/A'
              }
            </div>
          </div>
        </div>
      </div>

      {/* 01. PRELIQUIDACIÓN */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900">
        <div className={headerBlue}>
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg"><FileText size={20}/></div>
                <h1 className={titleStyle}>01. Preliquidacion <span className="ml-4 text-emerald-300">#{numeroControl}</span></h1>
            </div>
            <div className="flex items-center gap-2">
              {!editando ? (
                <div className="bg-white/20 px-6 py-2 rounded-full border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                  <Tag size={12} /> Estado: {status}
                  <button onClick={() => setEditando(true)} className="hover:text-emerald-300 transition-colors no-print"><Edit2 size={12}/></button>
                </div>
              ) : (
                <div className="bg-white px-2 py-1 rounded-full flex items-center gap-1 shadow-inner no-print">
                  <select value={nuevoStatus} onChange={(e) => setNuevoStatus(e.target.value)} className="bg-transparent text-slate-900 text-[10px] font-black uppercase outline-none px-2 py-1 cursor-pointer">
                    <option value="Creado">Creado</option><option value="Facturada">Facturada</option><option value="Finalizada">Finalizada</option><option value="Anulado">Anulado</option>
                  </select>
                  <button onClick={handleGuardarStatus} className="p-1 bg-emerald-500 text-white rounded-full"><Check size={12}/></button>
                  <button onClick={() => setEditando(false)} className="p-1 bg-rose-500 text-white rounded-full"><X size={12}/></button>
                </div>
              )}
            </div>
        </div>
        <div className="p-10 grid grid-cols-12 gap-x-12 gap-y-8 font-mono">
          <div className="col-span-12 md:col-span-5 space-y-6 text-slate-900 font-black uppercase">
            <div><span className={labelClass}>Consolidador</span><span className={valueStrong}>{house.consolidador?.nombre}</span></div>
            <div><span className={labelClass}>Consignatario</span><span className={valueStrong}>{house.consignatario?.nombre}</span></div>
            <div><span className={labelClass}>Naviera</span><span className={valueStrong}>{house.master?.viaje?.naviera?.nombre}</span></div>
            <div><span className={labelClass}>BL</span><span className={valueStrong}>{house.codigo_bl || house.codigoBl}</span></div>
          </div>
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="invisible h-8">.</div><div className="invisible h-8">.</div>
            <div><span className={labelClass}>Viaje</span><span className={valueStrong}>{formatViaje()}</span></div>
            <div className="grid grid-cols-2 gap-4">
              <div><span className={labelClass}>F. Atraque</span><span className={valueStrong}>{formatFechaBDD(house.fecha_atraque || house.fechaAtraque)}</span></div>
              <div><span className={labelClass}>Nombre del contrato</span><span className={valueStrong}>{house.contrato?.nombreContrato || 'S/C'}</span></div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-3 space-y-6 text-right">
            <div><span className={labelClass}>RIF</span><span className={valueStrong}>{house.consolidador?.tipoPersona}-{house.consolidador?.rif}</span></div>
            <div><span className={labelClass}>RIF</span><span className={valueStrong}>{house.consignatario?.tipoPersona}-{house.consignatario?.rif}</span></div>
            <div><span className={labelClass}>Fecha de Solicitud</span><span className={valueStrong}>{formatFechaBDD(fechaSolicitud)}</span></div>
            <div><span className={labelClass}>Fecha de Devolución</span><span className={valueStrong}>{formatFechaBDD(fechaHasta)}</span></div>
          </div>
        </div>
      </div>

      {/* 02. DEMORA (SOLO SI TIENE DATOS) */}
      {tieneDemora && (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900">
          <div className={headerBlue.replace('justify-between', '')}><div className="bg-white/20 p-2 rounded-lg mr-3"><Clock size={20}/></div><h1 className={titleStyle}>02. Demora</h1></div>
          <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                  <thead className="bg-slate-900 text-white uppercase tracking-tighter font-black">
                      <tr><th className="px-6 py-4">Equipo / Tipo</th><th className="px-4 py-4 text-center">Libres</th><th className="px-4 py-4 text-center">Desde</th><th className="px-4 py-4 text-center">Hasta</th><th className="px-4 py-4 text-center">Días Pasados</th><th className="px-4 py-4 text-center">Días Demora</th><th className="px-4 py-4 text-center">Tarifa ($)</th><th className="px-6 py-4 text-right">Monto</th></tr>
                  </thead>
                  <tbody className="font-black text-slate-900">
                      {demoras.map((d: any, i: number) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-5"><div>{d.equipo}</div><div className="text-[9px] uppercase">{d.tipo}</div></td>
                              <td className="px-4 py-5 text-center">{d.diasLibres}</td>
                              <td className="px-4 py-5 text-center">{d.desde}</td>
                              <td className="px-4 py-5 text-center">{d.hasta}</td>
                              <td className="px-4 py-5 text-center">{d.diasPasados}</td>
                              <td className="px-4 py-5 text-center">
                                  <span className={`px-2 py-1 rounded-full ${d.diasDemora > 0 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-900'}`}>
                                      {d.diasDemora}
                                  </span>
                              </td>
                              <td className="px-4 py-5 text-center text-[10px] leading-tight whitespace-pre-line">{d.tarifa}</td>
                              <td className="px-6 py-5 text-right whitespace-nowrap">{convert(d.monto).texto}</td>
                          </tr>
                      ))}
                      
                      {/* --- NUEVAS FILAS DE LOS AJUSTES APLICADOS --- */}
                      {ajustesDemora?.map((ajuste: any, i: number) => (
                          <tr key={`ajuste-${i}`} className="bg-red-50/30 text-rose-600 border-t-2 border-red-100">
                              <td colSpan={7} className="px-6 py-4 text-right uppercase text-[10px] tracking-widest font-black">
                                  AJUSTE: {ajuste.concepto}
                              </td>
                              <td className="px-6 py-4 text-right font-black whitespace-nowrap">
                                  {Number(ajuste.monto) > 0 ? `+ ${convert(ajuste.monto).texto}` : convert(ajuste.monto).texto}
                              </td>
                          </tr>
                      ))}

                      <tr className="bg-slate-50/50">
                          <td colSpan={7} className="px-6 py-4 text-right uppercase text-[10px] tracking-widest text-slate-400">Total Sección</td>
                          <td className="px-6 py-4 text-right font-black text-slate-900 text-[15px] border-t-2 border-slate-900 whitespace-nowrap">
                            {`${moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} ${Math.max(0, (demoras?.reduce((a:any, b:any) => a + convert(Number(b.monto || 0)).puro, 0) || 0) + (ajustesDemora?.reduce((a:any, b:any) => a + convert(Number(b.monto || 0)).puro, 0) || 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                          </td>
                      </tr>
                  </tbody>
              </table>
          </div>
        </div>
      )}

      {/* 03. SEGURO (SOLO SI TIENE DATOS) */}
      {tieneSeguro && (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black">
          <div className={headerBlue.replace('justify-between', '')}><div className="bg-white/20 p-2 rounded-lg mr-3"><ShieldCheck size={20}/></div><h1 className={titleStyle}>03. Seguro</h1></div>
          <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                  <thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4">Equipo</th><th className="px-6 py-4">Tipo</th><th className="px-6 py-4 text-right">Prima</th></tr></thead>
                  <tbody>
                      {seguros.map((s: any, i: number) => (<tr key={i} className="border-b border-slate-100"><td className="px-6 py-4">{s.equipo}</td><td className="px-6 py-4 uppercase">{s.tipo}</td><td className="px-6 py-4 text-right">{convert(s.monto).texto}</td></tr>))}
                      <tr className="bg-slate-50/50"><td colSpan={2} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{`${moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} ${seguros.reduce((a:any, b:any) => a + convert(Number(b.monto || 0)).puro, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</td></tr>
                  </tbody>
              </table>
          </div>
        </div>
      )}

      {/* 04. GASTOS POR BL (SOLO SI TIENE DATOS) */}
      {tieneGastosBl && (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black">
          <div className={headerBlue.replace('justify-between', '')}><div className="bg-white/20 p-2 rounded-lg mr-3"><ClipboardList size={18}/></div><h1 className={titleStyle}>04. Gastos por BL</h1></div>
          <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                  <thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-6 py-4 text-right">Monto Final</th></tr></thead>
                  <tbody>
                      {gastosBl.map((g: any, idx: number) => { const u = Number(g.monto); return (<tr key={idx} className="border-b border-slate-100"><td className="px-6 py-5 uppercase">{g.concepto}</td><td className="px-6 py-5 text-center">{convert(u).texto}</td><td className="px-6 py-5 text-center">{convert(u * Number(calculos.tasaIva)).texto}</td><td className="px-6 py-5 text-right">{convert(u * (1 + Number(calculos.tasaIva))).texto}</td></tr>)})} 
                      <tr className="bg-slate-50/50"><td colSpan={3} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{`${moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} ${gastosBl.reduce((acc: number, g: any) => acc + convert(Number(g.monto) * (1 + Number(calculos.tasaIva))).puro, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</td></tr>                  </tbody>
              </table>
          </div>
        </div>
      )}

      {/* 05. GASTOS POR EQUIPO (SOLO SI TIENE DATOS) */}
      {tieneGastosEq && (
        <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900 font-black">
          <div className={headerBlue.replace('justify-between', '')}><div className="bg-white/20 p-2 rounded-lg mr-3"><Truck size={18}/></div><h1 className={titleStyle}>05. Gastos por Equipo</h1></div>
          <div className="p-8">
              <table className="w-full text-left font-mono text-[11px] border border-slate-200 border-collapse">
                  <thead className="bg-slate-900 text-white uppercase font-black"><tr><th className="px-6 py-4 border-r border-slate-700">Tipo</th><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-4 py-4 text-center">Cant.</th><th className="px-6 py-4 text-right">Total</th></tr></thead>
                  <tbody>
                      {Object.keys(gastosAgrupados).map((tipo) => { const items = gastosAgrupados[tipo]; return items.map((g: any, idx: number) => { const u = Number(g.montoTotal || 0) / Number(g.cantidad || 1); return (<tr key={idx} className="border-b border-slate-100">{idx === 0 && (<td rowSpan={items.length} className="px-6 py-5 border-r bg-slate-50/30 text-center font-black uppercase">{tipo}</td>)}<td className="px-6 py-5 uppercase">{g.concepto}</td><td className="px-6 py-5 text-center">{convert(u).texto}</td><td className="px-6 py-5 text-center">{convert(u * Number(calculos.tasaIva)).texto}</td><td className="px-4 py-5 text-center">{g.cantidad}</td><td className="px-6 py-5 text-right">{convert((u * (1+Number(calculos.tasaIva))) * Number(g.cantidad)).texto}</td></tr>)})})}
                      <tr className="bg-slate-50/50"><td colSpan={5} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{`${moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} ${gastosEq.reduce((acc: number, g: any) => acc + convert(Number(g.montoTotal) * (1 + Number(calculos.tasaIva))).puro, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</td></tr>
                  </tbody>
              </table>
          </div>
        </div>
      )}

      {/* 06. RESUMEN FINAL */}
      {/* 06. RESUMEN FINAL */}
      <div className="flex justify-end pt-4 font-black">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-900 overflow-hidden text-slate-900">
              <div className={headerBlue.replace('justify-between', '')}>
                  <div className="bg-white/20 p-2 rounded-lg mr-3"><DollarSign size={20}/></div>
                  <h1 className={titleStyle}>Resumen</h1>
              </div>
              <div className="p-8 space-y-4 font-mono text-[13px]">
                  <div className="flex justify-between border-b pb-2"><span>Base Imponible</span><span>{convert(calculos.baseImponible).texto}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="text-[11px]">Monto Exento (E)</span><span>{convert(calculos.montoExento).texto}</span></div>
                  <div className="flex justify-between border-b pb-2"><span>Sub-Total</span><span>{convert(calculos.subTotal).texto}</span></div>
                  
                  {/* AQUÍ IMPRIMIMOS EL IVA RECALCULADO */}
                  <div className="flex justify-between border-b pb-2 text-slate-900 tracking-tighter uppercase">
                    IVA {labelIva}
                    <span>{moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} {ivaRecalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  
                  {/* AQUÍ IMPRIMIMOS EL TOTAL GENERAL RECALCULADO */}
                  <div className="flex justify-between border-b pb-2"><span className="text-[11px]">Total Preliquidación</span>
                    <span>{moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} {totalRecalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  
                  <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center mt-6 border shadow-inner">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500">Total a Pagar</span>
                    <span className="text-2xl text-[#1d63b8]">{moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')} {totalRecalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
              </div>
          </div>
      </div>

      <div className="flex justify-center gap-6 pt-10 no-print pb-24">
          <button onClick={() => window.history.back()} className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all"><ArrowLeft size={16}/> Volver al historial</button>
          <button 
              onClick={() => window.open(`/dashboard/preliqui/pdf/${id}`, '_blank')} 
              className="px-12 py-4 bg-slate-900 text-white rounded-2xl shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-black transition-all active:scale-95"
          >
              <Printer size={18}/> IMPRIMIR DOCUMENTO
          </button>
      </div>
    </div>
  )
}