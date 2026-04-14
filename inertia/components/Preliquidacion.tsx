import { useState, useEffect } from 'react'
import { 
  FileText, Clock, ShieldCheck, ClipboardList, 
  Truck, Printer, ArrowLeft, DollarSign, Coins, TrendingUp 
} from 'lucide-react'

export default function Preliquidacion({ house, demoras, seguros, gastosBl, gastosEq, calculos, fechaHasta, bcvRates }: any) {
  
  // --- A. ESTADO DE MONEDA Y TASA REAL ---
  const [moneda, setMoneda] = useState('Dolar')
  const [tasaActiva, setTasaActiva] = useState(0)

  // --- B. MOTOR DE CONVERSIÓN ---
  const convert = (montoUsd: number) => {
    let valorFinal = Number(montoUsd)
    let simbolo = '$'

    if (moneda === 'Bolivar') {
      valorFinal = montoUsd * (bcvRates?.usd || 1)
      simbolo = 'Bs'
    } else if (moneda === 'Euro') {
      const enBs = montoUsd * (bcvRates?.usd || 1)
      valorFinal = enBs / (bcvRates?.eur || 1)
      simbolo = '€'
    }
    
    return {
      texto: `${simbolo} ${valorFinal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      puro: valorFinal
    }
  }

  // Actualizar el cuadro de tasa según la moneda seleccionada
  useEffect(() => {
    if (moneda === 'Bolivar') setTasaActiva(bcvRates?.usd || 0)
    else if (moneda === 'Euro') setTasaActiva(bcvRates?.eur || 0)
    else setTasaActiva(0)
  }, [moneda, bcvRates])

  // --- C. ESTILOS, IVA Y FECHAS ---
  const tasaIva = Number(calculos.tasaIva)
  const labelIva = `${(tasaIva * 100).toFixed(0)}%`
  const labelClass = "text-[10px] font-black text-slate-400 uppercase tracking-widest block"
  const valueStrong = "text-slate-900 font-black uppercase text-[12px] block mt-1"
  const headerBlue = "bg-[#1d63b8] px-10 py-5 text-white flex items-center gap-3"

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
    return `${buque} V/${codigo}`
  }

  const gastosAgrupados = gastosEq.reduce((acc: any, g: any) => {
    if (!acc[g.tipo]) acc[g.tipo] = []
    acc[g.tipo].push(g)
    return acc
  }, {})

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in zoom-in-95 duration-500 pb-20 text-slate-900">
      
      {/* --- SELECTORES SUPERIORES (MONEDA Y TASA) --- */}
      <div className="flex justify-end gap-4 no-print">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-40">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><Coins size={12}/> Moneda</div>
          <select value={moneda} onChange={(e) => setMoneda(e.target.value)} className="w-full px-4 py-2 text-sm font-black text-slate-700 bg-transparent outline-none cursor-pointer">
            <option value="Dolar">Dolar ($)</option>
            <option value="Bolivar">Bolivar (Bs)</option>
            <option value="Euro">Euro (€)</option>
          </select>
        </div>
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-48">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><TrendingUp size={12}/> Tasa BCV del dia</div>
          <div className="px-4 py-2 text-sm font-black text-slate-900 text-center">
            {moneda === 'Dolar' ? '----' : `${tasaActiva.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs / ${moneda === 'Bolivar' ? '$' : '€'}`}
          </div>
        </div>
      </div>

      {/* 01. PRELIQUIDACIÓN */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className={headerBlue}><div className="bg-white/20 p-2 rounded-lg"><FileText size={20}/></div><h1 className="text-sm font-black uppercase tracking-[0.3em]">01. Preliquidacion</h1></div>
        <div className="p-10 grid grid-cols-12 gap-x-12 gap-y-8 font-mono">
          <div className="col-span-12 md:col-span-5 space-y-6">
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

      {/* 02. DETALLE DE DEMORA */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className={headerBlue}><div className="bg-white/20 p-2 rounded-lg"><Clock size={20}/></div><h1 className="text-sm font-black uppercase tracking-[0.3em]">02. Demora</h1></div>
        <div className="p-8">
            <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead className="bg-slate-900 text-white uppercase tracking-tighter">
                    <tr><th className="px-6 py-4">Equipo / Tipo</th><th className="px-4 py-4 text-center">Días Libres</th><th className="px-4 py-4 text-center">Desde</th><th className="px-4 py-4 text-center">Hasta</th><th className="px-4 py-4 text-center">Días Pasados</th><th className="px-4 py-4 text-center">Días Demora</th><th className="px-4 py-4 text-center">Tarifa ($)</th><th className="px-6 py-4 text-right">Monto ({moneda === 'Bolivar' ? 'Bs' : '$'})</th><th className="px-4 py-4 text-center">DG / RF</th></tr>
                </thead>
                <tbody className="font-black text-slate-900">
                    {demoras.map((d: any, i: number) => (
                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-5"><div>{d.equipo}</div><div className="text-slate-900 text-[9px] uppercase">{d.tipo}</div></td>
                            <td className="px-4 py-5 text-center text-slate-900">{d.diasLibres || 7}</td>
                            <td className="px-4 py-5 text-center text-slate-900">{d.desde}</td>
                            <td className="px-4 py-5 text-center text-slate-900">{d.hasta}</td>
                            <td className="px-4 py-5 text-center text-slate-900">{d.diasPasados}</td>
                            <td className="px-4 py-5 text-center"><span className={`px-2 py-1 rounded-full ${d.diasDemora > 0 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-900'}`}>{d.diasDemora}</span></td>
                            <td className="px-4 py-5 text-center text-[10px] font-bold text-slate-900 leading-tight whitespace-pre-line">{d.tarifa}</td>
                            <td className="px-6 py-5 text-right whitespace-nowrap text-slate-900">{convert(d.monto).texto}</td>
                            <td className="px-4 py-5 text-center text-slate-900 font-bold uppercase">N/A</td>
                        </tr>
                    ))}
                    <tr className="bg-slate-50/50">
                        <td colSpan={7} className="px-6 py-4 text-right font-black uppercase text-[10px] tracking-widest text-slate-900">Total</td>
                        <td className="px-6 py-4 text-right font-black text-slate-900 text-[15px] border-t-2 border-slate-900 whitespace-nowrap">
                            {convert(demoras.reduce((a:any, b:any) => a + Number(b.monto || 0), 0)).texto}
                        </td>
                        <td className="px-4 py-4 text-center text-slate-900 font-bold">N/A</td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>

      {/* 03. SEGURO */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className={headerBlue}><div className="bg-white/20 p-2 rounded-lg"><ShieldCheck size={20}/></div><h1 className="text-sm font-black uppercase tracking-[0.3em]">03. Seguro</h1></div>
        <div className="p-8">
            <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead className="bg-slate-900 text-white uppercase tracking-tighter">
                    <tr><th className="px-6 py-4">Equipo</th><th className="px-6 py-4">Tipo</th><th className="px-6 py-4 text-right">Prima ({moneda === 'Bolivar' ? 'Bs' : '$'})</th></tr>
                </thead>
                <tbody className="font-black text-slate-900">
                    {seguros.map((s: any, i: number) => (
                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 text-[12px] text-slate-900">{s.equipo}</td>
                            <td className="px-6 py-4 text-slate-900 uppercase">{s.tipo}</td>
                            <td className="px-6 py-4 text-right whitespace-nowrap text-slate-900">{convert(s.monto).texto}</td>
                        </tr>
                    ))}
                    <tr className="bg-slate-50/50">
                        <td colSpan={2} className="px-6 py-4 text-right font-black uppercase text-[10px] tracking-widest text-slate-900">Total</td>
                        <td className="px-6 py-4 text-right font-black text-slate-900 text-[15px] border-t-2 border-slate-900 whitespace-nowrap">
                            {convert(seguros.reduce((a:any, b:any) => a + Number(b.monto || 0), 0)).texto}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>

      {/* 04. GASTOS POR BL */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className={headerBlue}><div className="bg-white/20 p-2 rounded-lg"><ClipboardList size={20}/></div><h1 className="text-sm font-black uppercase tracking-[0.3em]">04. Gastos por BL</h1></div>
        <div className="p-8">
            <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead className="bg-slate-900 text-white uppercase tracking-tighter">
                    <tr><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-6 py-4 text-right">Monto Final</th></tr>
                </thead>
                <tbody className="font-black text-slate-900">
                    {gastosBl.map((g: any) => {
                        const unit = Number(g.monto || 0);
                        const ivaVal = unit * tasaIva;
                        return (
                            <tr key={g.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-5 text-[12px] uppercase text-slate-900">{g.concepto}</td>
                                <td className="px-6 py-5 text-center text-slate-900">{convert(unit).texto}</td>
                                <td className="px-6 py-5 text-center text-slate-900">{convert(ivaVal).texto}</td>
                                <td className="px-6 py-5 text-right whitespace-nowrap text-slate-900">{convert(unit + ivaVal).texto}</td>
                            </tr>
                        )
                    })}
                    <tr className="bg-slate-50/50">
                        <td colSpan={3} className="px-6 py-4 text-right font-black uppercase text-[10px] tracking-widest text-slate-900">Total</td>
                        <td className="px-6 py-4 text-right font-black text-slate-900 text-[15px] border-t-2 border-slate-900 whitespace-nowrap">
                            {convert(gastosBl.reduce((acc: number, g: any) => acc + (Number(g.monto) * (1 + tasaIva)), 0)).texto}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>

      {/* 05. GASTOS POR EQUIPO */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className={headerBlue}><div className="bg-white/20 p-2 rounded-lg"><Truck size={20}/></div><h1 className="text-sm font-black uppercase tracking-[0.3em]">05. Gastos por Equipo</h1></div>
        <div className="p-8">
            <table className="w-full text-left font-mono text-[11px] border border-slate-200 border-collapse">
                <thead className="bg-slate-900 text-white uppercase tracking-tighter">
                    <tr><th className="px-6 py-4 border-r border-slate-700">Tipo</th><th className="px-6 py-4">Concepto</th><th className="px-6 py-4 text-center">Unitario</th><th className="px-6 py-4 text-center">IVA {labelIva}</th><th className="px-4 py-4 text-center">Cant.</th><th className="px-6 py-4 text-right">Monto Total</th></tr>
                </thead>
                <tbody className="font-black text-slate-900">
                    {Object.keys(gastosAgrupados).map((tipo) => {
                        const items = gastosAgrupados[tipo];
                        return items.map((g: any, index: number) => {
                            const unit = Number(g.montoTotal || 0) / Number(g.cantidad || 1);
                            const ivaU = unit * tasaIva;
                            return (
                                <tr key={`${tipo}-${index}`} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    {index === 0 && (<td rowSpan={items.length} className="px-6 py-5 text-slate-900 uppercase border-r border-slate-200 align-middle bg-slate-50/30 text-center font-black">{tipo}</td>)}
                                    <td className="px-6 py-5 text-[12px] uppercase text-slate-900">{g.concepto}</td>
                                    <td className="px-6 py-5 text-center text-slate-900">{convert(unit).texto}</td>
                                    <td className="px-6 py-5 text-center text-slate-900">{convert(ivaU).texto}</td>
                                    <td className="px-4 py-5 text-center text-[13px] text-slate-900">{g.cantidad}</td>
                                    <td className="px-6 py-5 text-right whitespace-nowrap text-slate-900">{convert((unit + ivaU) * Number(g.cantidad)).texto}</td>
                                </tr>
                            )
                        })
                    })}
                    <tr className="bg-slate-50/50">
                        <td colSpan={5} className="px-6 py-4 text-right font-black uppercase text-[10px] tracking-widest text-slate-900">Total</td>
                        <td className="px-6 py-4 text-right font-black text-slate-900 text-[15px] border-t-2 border-slate-900 whitespace-nowrap">
                            {convert(gastosEq.reduce((acc: number, g: any) => acc + (Number(g.montoTotal) * (1 + tasaIva)), 0)).texto}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>

      {/* 06. RESUMEN LIQUIDACIÓN FINAL (TOTALE) - REPLICA image_726606.png */}
      <div className="flex justify-end pt-4">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-900 overflow-hidden">
              <div className={headerBlue}>
                  <div className="bg-white/20 p-2 rounded-lg"><DollarSign size={20}/></div>
                  <h1 className="text-sm font-black uppercase tracking-[0.3em]">Resumen</h1>
              </div>
              <div className="p-8 space-y-4 font-mono text-[13px]">
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="font-bold text-slate-900 uppercase">Base Imponible</span>
                      <span className="font-black text-slate-900">{convert(calculos.baseImponible).texto}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="font-bold text-slate-900 uppercase text-[11px]">Monto Exento (E)</span>
                      <span className="font-black text-slate-900">{convert(calculos.montoExento).texto}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="font-bold text-slate-900 uppercase">Sub-Total</span>
                      <span className="font-black text-slate-900">{convert(calculos.subTotal).texto}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2 text-slate-900">
                      <span className="font-black uppercase tracking-tighter">IVA ({labelIva})</span>
                      <span className="font-black">{convert(calculos.iva).texto}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="font-bold text-slate-900 uppercase text-[11px]">Total Preliquidación</span>
                      <span className="font-black text-slate-900">{convert(calculos.total).texto}</span>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center mt-6 border border-slate-100 shadow-inner">
                      <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Total a Pagar</span>
                      <span className="text-2xl font-black text-slate-900 tracking-tighter">{convert(calculos.total).texto}</span>
                  </div>
              </div>
          </div>
      </div>

      {/* BOTONES DE ACCIÓN FINAL */}
      <div className="flex justify-center gap-6 pt-10 no-print pb-24">
          <button onClick={() => window.history.back()} className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all"><ArrowLeft size={16}/> Volver a corregir</button>
          <button onClick={() => window.print()} className="px-12 py-4 bg-slate-900 text-white rounded-2xl shadow-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-black transition-all"><Printer size={18}/> Imprimir Preliquidación</button>
      </div>
    </div>
  )
}