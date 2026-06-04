import { useState, useEffect, useMemo } from 'react'
import axios from 'axios' 
import { 
  FileText, Clock, ShieldCheck, ClipboardList, 
  Truck, Printer, ArrowLeft, DollarSign, Coins, TrendingUp, Save, CheckCircle2,
  Edit3, Plus,
} from 'lucide-react'

export default function Preliquidacion({ house, demoras, seguros, gastosBl, gastosEq, calculos, fechaHasta, bcvRates, ajustesDemora }: any) {
  
  // --- LÓGICA DE COMPROBACIÓN DE FECHA ---
  const [timestampSolicitud] = useState(new Date())
  const visualSolicitud = timestampSolicitud.toLocaleDateString('es-VE', { day: '2-digit', month: '2-digit', year: 'numeric' })
  
  const esHoy = useMemo(() => {
    const hoyStr = timestampSolicitud.toISOString().split('T')[0]
    const devolucionStr = fechaHasta.split('T')[0]
    return hoyStr === devolucionStr
  }, [fechaHasta, timestampSolicitud])

  // --- ESTADOS PARA TASAS MANUALES ---
  const [showModal, setShowModal] = useState(false)
  const [manualUsd, setManualUsd] = useState('')
  const [manualEur, setManualEur] = useState('')
  const [tasasConfirmadas, setTasasConfirmadas] = useState(false)

  // --- A. ESTADO DE MONEDA Y TASA REAL ---
  const [moneda, setMoneda] = useState('Dolar')
  const [tasaActiva, setTasaActiva] = useState(0)

  // --- LÓGICA DE TASAS DE REFERENCIA ---
  const refUsd = esHoy ? (bcvRates?.usd || 0) : (tasasConfirmadas ? Number(manualUsd) : 0)
  const refEur = esHoy ? (bcvRates?.eur || 0) : (tasasConfirmadas && manualEur ? Number(manualEur) : 0)

  // --- PROTECCIÓN DE SELECCIÓN DE MONEDA ---
  useEffect(() => {
    if (moneda === 'Bolivar' && refUsd === 0) setMoneda('Dolar')
    if (moneda === 'Euro' && (refUsd === 0 || refEur === 0)) setMoneda('Dolar')
  }, [refUsd, refEur, moneda])

  // --- B. MOTOR DE CONVERSIÓN CON REDONDEO CONTABLE REAL ---
  const convert = (montoUsd: number) => {
    let valorFinal = Number(montoUsd)
    let simbolo = '$'

    if (moneda === 'Bolivar') {
      valorFinal = Math.round((montoUsd * refUsd) * 100) / 100
      simbolo = 'Bs'
    } else if (moneda === 'Euro') {
      if (refUsd && refEur) {
        const enBs = Math.round((montoUsd * refUsd) * 100) / 100
        valorFinal = Math.round((enBs / refEur) * 100) / 100
        simbolo = '€'
      }
    } else {
      valorFinal = Math.round(montoUsd * 100) / 100
    }
    return { 
      texto: `${simbolo} ${valorFinal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
      puro: valorFinal 
    }
  }

  useEffect(() => {
    if (moneda === 'Bolivar') setTasaActiva(refUsd)
    else if (moneda === 'Euro') setTasaActiva(refEur)
    else setTasaActiva(refUsd)
  }, [moneda, refUsd, refEur])

  // --- ESTADOS DE INCLUSIÓN POR SECCIÓN ---
  const [incDemora, setIncDemora] = useState(true)
  const [incSeguro, setIncSeguro] = useState(true)
  const [incGastosBl, setIncGastosBl] = useState(true)
  const [incGastosEq, setIncGastosEq] = useState(true)

  // --- ESTADOS PARA GUARDADO ---
  const [guardado, setGuardado] = useState(false) 
  const [infoGuardada, setInfoGuardada] = useState({ id: '', numero: '', status: '' })
  const [mensajeExito, setMensajeExito] = useState(false)

  const tasaIvaRef = Number(calculos.tasaIva)

  // --- C. MOTOR DE COMPILACIÓN Y REDONDEO EN CASCADA UNIFICADO ---
  const preliquiCalculada = useMemo(() => {
    // 1. Procesar Demoras
    const demorasProcesadas = demoras.map((d: any) => {
      const convertido = convert(Number(d.monto || 0))
      return { ...d, localMonto: convertido.puro, textoMonto: convertido.texto }
    })
    const sumaDemoraBase = incDemora ? demorasProcesadas.reduce((acc: number, d: any) => acc + d.localMonto, 0) : 0

    // 1.5 Procesar Ajustes en Demora
    const ajustesProcesados = (ajustesDemora || []).map((a: any) => {
      const convertido = convert(Number(a.monto || 0))
      return { ...a, localMonto: convertido.puro, textoMonto: convertido.texto }
    })
    const sumaAjustes = incDemora ? ajustesProcesados.reduce((acc: number, a: any) => acc + a.localMonto, 0) : 0
    
    const totalDemora = Math.max(0, sumaDemoraBase + sumaAjustes)

    // 2. Procesar Seguros
    const segurosProcesados = seguros.map((s: any) => {
      const convertido = convert(Number(s.monto || 0))
      return { ...s, localMonto: convertido.puro, textoMonto: convertido.texto }
    })
    const totalSeguro = incSeguro ? segurosProcesados.reduce((acc: number, s: any) => acc + s.localMonto, 0) : 0

    // 3. Procesar Gastos BL
    const gastosBlProcesados = gastosBl.map((g: any) => {
      const unitario = convert(Number(g.monto || 0)).puro
      const iva = Math.round((unitario * tasaIvaRef) * 100) / 100
      const final = Math.round((unitario + iva) * 100) / 100
      return { ...g, localUnitario: unitario, localIva: iva, localFinal: final }
    })
    const totalBlBase = incGastosBl ? gastosBlProcesados.reduce((acc: number, g: any) => acc + g.localUnitario, 0) : 0
    const totalBlIva = incGastosBl ? gastosBlProcesados.reduce((acc: number, g: any) => acc + g.localIva, 0) : 0
    const totalBlFinal = incGastosBl ? gastosBlProcesados.reduce((acc: number, g: any) => acc + g.localFinal, 0) : 0

    // 4. Procesar Gastos Equipo (Se amarra la suma de forma exacta para evitar descuadres de centavos)
    const gastosEqProcesados = gastosEq.map((g: any) => {
      const cantidad = Number(g.cantidad || 1)
      const unitarioUsd = Number(g.montoTotal || 0) / cantidad
      
      const unitarioLocal = convert(unitarioUsd).puro
      const ivaLocal = Math.round((unitarioLocal * tasaIvaRef) * 100) / 100
      
      const localBaseRow = Math.round((unitarioLocal * cantidad) * 100) / 100
      const localIvaRow = Math.round((ivaLocal * cantidad) * 100) / 100
      const totalFilaRow = Math.round((localBaseRow + localIvaRow) * 100) / 100
      
      return {
        ...g,
        localUnitario: unitarioLocal,
        localIva: ivaLocal,
        localTotalRow: totalFilaRow,
        localBaseRow: localBaseRow,
        localIvaRow: localIvaRow
      }
    })
    const totalEqBase = incGastosEq ? gastosEqProcesados.reduce((acc: number, g: any) => acc + g.localBaseRow, 0) : 0
    const totalEqIva = incGastosEq ? gastosEqProcesados.reduce((acc: number, g: any) => acc + g.localIvaRow, 0) : 0
    const totalEqFinal = incGastosEq ? gastosEqProcesados.reduce((acc: number, g: any) => acc + g.localTotalRow, 0) : 0

    // 5. Consolidación de Cifras del Resumen basadas estrictamente en las celdas redondeadas
    const baseImponible = Math.round((totalBlBase + totalEqBase) * 100) / 100
    const montoExento = Math.round((totalDemora + totalSeguro) * 100) / 100
    const subTotal = Math.round((baseImponible + montoExento) * 100) / 100
    const iva = Math.round((totalBlIva + totalEqIva) * 100) / 100
    const total = Math.round((subTotal + iva) * 100) / 100

    return {
      demoras: demorasProcesadas,
      ajustesDemora: ajustesProcesados,
      seguros: segurosProcesados,
      gastosBl: gastosBlProcesados,
      gastosEq: gastosEqProcesados,
      totalDemora,
      totalSeguro,
      totalBlFinal,
      totalEqFinal,
      calculosResumen: { baseImponible, montoExento, subTotal, iva, total }
    }
  }, [incDemora, incSeguro, incGastosBl, incGastosEq, moneda, refUsd, refEur, demoras, ajustesDemora, seguros, gastosBl, gastosEq, tasaIvaRef])

  // Vinculamos la variable 'td' de los totales directamente al Resumen Limpio del useMemo
  const td = preliquiCalculada.calculosResumen

  // --- D. AUXILIARES DE ESTILOS Y FORMATO ---
  const labelIva = `${(tasaIvaRef * 100).toFixed(0)}%`
  const labelClass = "text-[10px] font-black text-slate-400 uppercase tracking-widest block"
  const valueStrong = "text-slate-900 font-black uppercase text-[12px] block mt-1"
  const headerBlue = "bg-[#1d63b8] px-10 py-5 text-white flex items-center justify-between"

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

  const formatCurrency = (val: number) => {
    const simbolo = moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')
    return `${simbolo} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const gastosEqAgrupados = useMemo(() => {
    return (incGastosEq ? preliquiCalculada.gastosEq : []).reduce((acc: any, g: any) => {
      if (!acc[g.tipo]) acc[g.tipo] = []
      acc[g.tipo].push(g); return acc
    }, {})
  }, [incGastosEq, preliquiCalculada.gastosEq])

  // --- E. FUNCIÓN DE GUARDADO ---
  const handleGuardar = async () => {
    if (!esHoy && moneda !== 'Dolar' && !tasasConfirmadas) {
        alert("Debe configurar las tasas manuales para usar esta moneda.");
        return;
    }

    if (!window.confirm('¿Deseas guardar esta preliquidación con la selección actual?')) return

    try {
      const response = await axios.post('/dashboard/preliqui/guardar', {
        houseId: house.id,
        moneda,
        tasaBcv: moneda === 'Dolar' ? null : (refUsd > 0 ? refUsd : null),
        tasaEurBcv: (moneda === 'Euro' && refEur > 0) ? refEur : null,
        fechaHasta,
        incDemora, incSeguro, incGastosBl, incGastosEq,
        demorasFull: demoras,
        segurosFull: seguros,
        gastosBl: incGastosBl ? gastosBl : [],
        gastosEq: incGastosEq ? gastosEq : [],
        ajustesDemoraFull: ajustesDemora || [], // PASAMOS LOS AJUSTES A GUARDAR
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
      
      {/* MODAL DE TASAS MANUALES */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border-2 border-slate-100 animate-in zoom-in-95">
            <div className="bg-[#1d63b8] p-8 text-white">
              <div className="flex items-center gap-3"><TrendingUp size={24}/><h3 className="text-sm font-black uppercase tracking-widest">Tasas de Cambio Manual</h3></div>
              <p className="text-[9px] font-bold text-blue-100 uppercase mt-2">Ingresa las tasas para la fecha: {formatDate(fechaHasta)}</p>
            </div>
            <div className="p-8 space-y-6">
              <div>
                <label className={labelClass + " mb-2"}>Tasa Dólar (Bs.) *</label>
                <div className="relative">
                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="number" step="0.0001" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-black outline-none focus:border-blue-500 transition-all" value={manualUsd} onChange={(e) => setManualUsd(e.target.value)} placeholder="0.0000"/>
                </div>
              </div>
              <div>
                <label className={labelClass + " mb-2"}>Tasa Euro (Bs.) - Opcional</label>
                <div className="relative">
                    <Coins size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="number" step="0.0001" className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-black outline-none focus:border-blue-500 transition-all" value={manualEur} onChange={(e) => setManualEur(e.target.value)} placeholder="0.0000"/>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-4 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-all">Cancelar</button>
                <button onClick={() => { if(!manualUsd || Number(manualUsd) <= 0) return alert("La tasa dólar es obligatoria."); setTasasConfirmadas(true); setShowModal(false); }} className="flex-1 py-4 bg-[#1d63b8] text-white rounded-2xl text-[10px] font-black uppercase shadow-lg active:scale-95 transition-all">Guardar Tasas</button>
              </div>
            </div>
          </div>
        </div>
      )}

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
      <div className="flex justify-end gap-4 no-print items-center">
        {!esHoy && !guardado && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-[10px] uppercase transition-all shadow-lg bg-amber-600 text-white hover:bg-amber-700 active:scale-95">
            {tasasConfirmadas ? <Edit3 size={14}/> : <Plus size={14}/>}
            {tasasConfirmadas ? 'Editar Tasas Manuales' : 'Agregar Tasas Manuales'}
          </button>
        )}

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-40">
          <div className="bg-[#1d63b8] px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2"><Coins size={12}/> Moneda</div>
          <select value={moneda} onChange={(e) => setMoneda(e.target.value)} disabled={guardado} className="w-full px-4 py-2 text-sm font-black text-slate-700 bg-transparent outline-none cursor-pointer disabled:opacity-50">
            <option value="Dolar">Dolar ($)</option>
            <option value="Bolivar" disabled={!esHoy && !tasasConfirmadas}>Bolivar (Bs) {!esHoy && !tasasConfirmadas && '(N/A)'}</option>
            <option value="Euro" disabled={refEur === 0}>Euro (€) {refEur === 0 && '(N/A)'}</option>
          </select>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden w-48">
          <div className={`${esHoy ? 'bg-[#1d63b8]' : 'bg-amber-600'} px-4 py-1 text-white text-[10px] font-black uppercase flex items-center gap-2`}><TrendingUp size={12}/> Tasa Aplicada</div>
          <div className="px-4 py-2 text-sm font-black text-slate-900 text-center">
            {refUsd === 0 ? '----' : `${tasaActiva.toLocaleString('es-VE', { minimumFractionDigits: 2 })} Bs`}
          </div>
        </div>
      </div>

      {/* 01. PRELIQUIDACIÓN */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden text-slate-900">
        <div className={headerBlue}>
            <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg"><FileText size={20}/></div>
                <h1 className="text-sm font-black uppercase tracking-[0.3em]">01. Preliquidacion {guardado && <span className="ml-4 text-emerald-300 font-black">#{infoGuardada.numero}</span>}</h1>
            </div>
            {guardado && <div className="bg-white/20 px-6 py-2 rounded-full border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>Estado: {infoGuardada.status}</div>}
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
                      {preliquiCalculada.demoras.map((d: any, i: number) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-5"><div>{d.equipo}</div><div className="text-[9px] uppercase">{d.tipo}</div></td>
                              <td className="px-4 py-5 text-center">{d.diasLibres}</td>
                              <td className="px-4 py-5 text-center">{d.desde}</td>
                              <td className="px-4 py-5 text-center">{d.hasta}</td>
                              <td className="px-4 py-5 text-center">{d.diasPasados}</td>
                              <td className="px-4 py-5 text-center"><span className={`px-2 py-1 rounded-full ${d.diasDemora > 0 ? 'bg-red-600 text-white' : 'bg-slate-100'}`}>{d.diasDemora}</span></td>
                              <td className="px-4 py-5 text-center leading-tight">{d.tarifa}</td>
                              <td className="px-6 py-5 text-right">{d.textoMonto}</td>
                          </tr>
                      ))}
                      
                      {/* FILAS DE LOS AJUSTES APLICADOS */}
                      {preliquiCalculada.ajustesDemora?.map((ajuste: any, i: number) => (
                          <tr key={`ajuste-${i}`} className="bg-red-50/50 text-rose-600 border-t-2 border-red-100">
                              <td colSpan={7} className="px-6 py-4 text-right uppercase text-[10px] tracking-widest font-black">
                                  AJUSTE: {ajuste.concepto}
                              </td>
                              <td className="px-6 py-4 text-right font-black whitespace-nowrap">
                                  {ajuste.localMonto > 0 ? `+ ${ajuste.textoMonto}` : ajuste.textoMonto}
                              </td>
                          </tr>
                      ))}

                      <tr className="bg-slate-50/50"><td colSpan={7} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{formatCurrency(preliquiCalculada.totalDemora)}</td></tr>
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
                <tbody>
                  {preliquiCalculada.seguros.map((s: any, i: number) => (<tr key={i} className="border-b border-slate-100"><td className="px-6 py-4">{s.equipo}</td><td className="px-6 py-4 uppercase">{s.tipo}</td><td className="px-6 py-4 text-right">{s.textoMonto}</td></tr>))}
                  <tr className="bg-slate-50/50"><td colSpan={2} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{formatCurrency(preliquiCalculada.totalSeguro)}</td></tr>
                </tbody></table>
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
                <tbody>
                  {preliquiCalculada.gastosBl.map((g: any, idx: number) => (
                    <tr key={idx} className="border-b border-slate-100">
                      <td className="px-6 py-5 uppercase">{g.concepto}</td>
                      <td className="px-6 py-5 text-center">{formatCurrency(g.localUnitario)}</td>
                      <td className="px-6 py-5 text-center">{formatCurrency(g.localIva)}</td>
                      <td className="px-6 py-5 text-right">{formatCurrency(g.localFinal)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/50"><td colSpan={3} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{formatCurrency(preliquiCalculada.totalBlFinal)}</td></tr>
                </tbody></table>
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
                  <tbody>
                    {Object.keys(gastosEqAgrupados).map((tipo) => { 
                      const items = gastosEqAgrupados[tipo]; 
                      return items.map((g: any, idx: number) => (
                        <tr key={idx} className="border-b border-slate-100">
                          {idx === 0 && (<td rowSpan={items.length} className="px-6 py-5 border-r bg-slate-50/30 text-center font-black uppercase">{tipo}</td>)}
                          <td className="px-6 py-5 uppercase">{g.concepto}</td>
                          <td className="px-6 py-5 text-center">{formatCurrency(g.localUnitario)}</td>
                          <td className="px-6 py-5 text-center">{formatCurrency(g.localIva)}</td>
                          <td className="px-4 py-5 text-center">{g.cantidad}</td>
                          <td className="px-6 py-5 text-right">{formatCurrency(g.localTotalRow)}</td>
                        </tr>
                      ))
                    })}
                  <tr className="bg-slate-50/50"><td colSpan={5} className="px-6 py-4 text-right uppercase text-[10px]">Total</td><td className="px-6 py-4 text-right text-[15px] border-t-2 border-slate-900">{formatCurrency(preliquiCalculada.totalEqFinal)}</td></tr>
                  </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 06. RESUMEN RECALCULADO */}
      <div className="flex justify-end pt-4 font-black">
          <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-900 overflow-hidden text-slate-900">
              <div className={headerBlue.replace('justify-between', '')}><DollarSign size={20}/><h1 className="text-sm font-black uppercase tracking-[0.3em]">Resumen</h1></div>
              <div className="p-8 space-y-4 font-mono text-[13px]">
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-slate-900">Base Imponible</span><span>{formatCurrency(td.baseImponible)}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-[11px] text-slate-900">Monto Exento (E)</span><span>{formatCurrency(td.montoExento)}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-slate-900">Sub-Total</span><span>{formatCurrency(td.subTotal)}</span></div>
                  <div className="flex justify-between border-b pb-2 text-slate-900 font-black tracking-tighter uppercase">IVA ({labelIva})<span>{formatCurrency(td.iva)}</span></div>
                  <div className="flex justify-between border-b pb-2"><span className="font-bold uppercase text-[11px] text-slate-900">Total Preliquidación</span><span>{formatCurrency(td.total)}</span></div>
                  <div className="bg-slate-50 p-6 rounded-3xl flex justify-between items-center mt-6 border shadow-inner"><span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total a Pagar</span><span className="text-2xl font-black text-[#1d63b8]">{formatCurrency(td.total)}</span></div>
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
              <Printer size={18}/> Imprimir Preliquidación 
            </button>
          )}
      </div>
    </div>
  )
}