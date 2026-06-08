import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useForm, router } from '@inertiajs/react'
import { 
  FileSpreadsheet, Anchor, Briefcase, ChevronDown, ChevronUp, 
  FileText, Layers, HelpCircle, ShieldCheck, Plus, X, Percent, AlertCircle,
  Edit2, Copy, Trash2
} from 'lucide-react'

interface ContratosProps {
  contratos: any[]
  navieras: any[]
  consolidadores: any[]
  tipoEquipos: any[]
}

export default function Contratos({ contratos, navieras, consolidadores, tipoEquipos }: ContratosProps) {
  const [expandedContratoId, setExpandedContratoId] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [cloneModalOpen, setCloneModalOpen] = useState(false)
  const [editingContrato, setEditingContrato] = useState<any>(null)
  const [mounted, setMounted] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => setMounted(true), [])

  const [tempGastoBl, setTempGastoBl] = useState({ concepto: '', monto: '' })
  const [tempGastoEq, setTempGastoEq] = useState({ concepto: '', monto: '' })
  const [tempCondicion, setTempCondicion] = useState({ tipoEquipoId: '', diasLibres: '', intervalo: '1-99', montoDemoraDiaria: '', montoSeguro: '0' })

  const { data, setData, post, patch, clearErrors, processing, errors } = useForm({
    navieraId: '',
    consolidadorId: '',
    nombreContrato: '',
    numeroContrato: '',
    referencia: '',
    ivaGlobal: '16',
    gastosBl: [] as any[],
    gastosEquipo: [] as any[],
    condiciones: [] as any[]
  })

  // Formulario independiente para el Modal de Clonar
  const cloneForm = useForm({
    id: null as any,
    nombreContrato: '',
    numeroContrato: ''
  })

  const toggleExpand = (id: number) => {
    setExpandedContratoId(expandedContratoId === id ? null : id)
  }

  const handleOpenModal = () => {
    clearErrors()
    setLocalError(null)
    setEditingContrato(null)
    
    // FORZAMOS EL VACIADO EXPLÍCITO (Evitamos el caché de Inertia)
    setData({
      navieraId: '', consolidadorId: '', nombreContrato: '', numeroContrato: '', referencia: '',
      ivaGlobal: '16', gastosBl: [], gastosEquipo: [], condiciones: []
    })
    
    setTempGastoBl({ concepto: '', monto: '' })
    setTempGastoEq({ concepto: '', monto: '' })
    setTempCondicion({ tipoEquipoId: '', diasLibres: '', intervalo: '1-99', montoDemoraDiaria: '', montoSeguro: '0' })
    setModalOpen(true)
  }

  const openEditModal = (c: any) => {
    clearErrors()
    setLocalError(null)
    setEditingContrato(c)
    
    // 1. Buscamos el IVA guardado en la Base de Datos
    let ivaRecuperado = '16'
    if (c.grupoGasto?.detalles && c.grupoGasto.detalles.length > 0) {
      ivaRecuperado = String(Math.round(Number(c.grupoGasto.detalles[0].iva) * 100))
    } else if (c.condicionesEquipo?.[0]?.grupoGasto?.detalles && c.condicionesEquipo[0].grupoGasto.detalles.length > 0) {
      ivaRecuperado = String(Math.round(Number(c.condicionesEquipo[0].grupoGasto.detalles[0].iva) * 100))
    }

    // MAPEO SEGURO
    setData({
      navieraId: String(c.navieraId || ''),
      consolidadorId: String(c.consolidadorId || ''),
      nombreContrato: c.nombreContrato,
      numeroContrato: c.numeroContrato,
      referencia: c.referencia || '',
      ivaGlobal: ivaRecuperado, // <-- El IVA se recupera correctamente aquí
      gastosBl: (c.grupoGasto?.detalles || []).map((d: any) => ({
        ...d,
        monto: Number(d.monto),
        iva: Number(d.iva)
      })),
      gastosEquipo: (c.condicionesEquipo?.[0]?.grupoGasto?.detalles || []).map((d: any) => ({
        ...d,
        monto: Number(d.monto),
        iva: Number(d.iva)
      })),
      condiciones: c.condicionesEquipo?.map((ce: any) => ({
        tipoEquipoId: ce.tipoEquipoId,
        tipoEquipoSiglas: ce.tipoEquipo?.siglas,
        diasLibres: Number(ce.diasLibres),
        intervalo: ce.intervalo,
        montoDemoraDiaria: Number(ce.montoDemoraDiaria),
        montoSeguro: Number(ce.montoSeguro)
      })) || []
    })
    
    setTempGastoBl({ concepto: '', monto: '' })
    setTempGastoEq({ concepto: '', monto: '' })
    setTempCondicion({ tipoEquipoId: '', diasLibres: '', intervalo: '1-99', montoDemoraDiaria: '', montoSeguro: '0' })
    setModalOpen(true)
  }

  const openCloneModal = (c: any) => {
    cloneForm.clearErrors()
    cloneForm.setData({
      id: c.id,
      nombreContrato: `${c.nombreContrato}_COPIA`,
      numeroContrato: ''
    })
    setCloneModalOpen(true)
  }

  const handleDelete = (c: any) => {
    if (window.confirm(`¿Estás seguro de eliminar el contrato "${c.nombreContrato} #${c.numeroContrato}"? Se borrarán todas sus tarifas y condiciones de la base de datos.`)) {
      router.delete(`/dashboard/contratos/delete/${c.id}`, {
        preserveScroll: true,
        onError: (errors: any) => {
          if (errors.delete) {
            alert(`⚠️ ACCIÓN DENEGADA:\n\n${errors.delete}`);
          }
        }
      })
    }
  }

  const addGastoBl = () => {
    if (!tempGastoBl.concepto || !tempGastoBl.monto) return
    setData('gastosBl', [...data.gastosBl, { concepto: tempGastoBl.concepto, monto: Number(tempGastoBl.monto) }])
    setTempGastoBl({ concepto: '', monto: '' })
  }

  const addGastoEquipo = () => {
    if (!tempGastoEq.concepto || !tempGastoEq.monto) return
    setData('gastosEquipo', [...data.gastosEquipo, { concepto: tempGastoEq.concepto, monto: Number(tempGastoEq.monto) }])
    setTempGastoEq({ concepto: '', monto: '' })
  }

  const addCondicion = () => {
    if (!tempCondicion.tipoEquipoId || !tempCondicion.diasLibres || !tempCondicion.montoDemoraDiaria || !tempCondicion.intervalo) return
    const equipo = tipoEquipos.find(t => t.id === Number(tempCondicion.tipoEquipoId))
    
    setData('condiciones', [...data.condiciones, {
      tipoEquipoId: Number(tempCondicion.tipoEquipoId),
      tipoEquipoSiglas: equipo?.siglas || 'N/A',
      diasLibres: Number(tempCondicion.diasLibres),
      intervalo: tempCondicion.intervalo,
      montoDemoraDiaria: Number(tempCondicion.montoDemoraDiaria),
      montoSeguro: Number(tempCondicion.montoSeguro)
    }])
    setTempCondicion({ tipoEquipoId: '', diasLibres: '', intervalo: '1-99', montoDemoraDiaria: '', montoSeguro: '0' })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') e.preventDefault()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)

    if (!data.navieraId) { setLocalError('Debe seleccionar una Naviera.'); return }
    if (!data.consolidadorId) { setLocalError('Debe seleccionar un Consolidador logístico.'); return }
    if (!data.nombreContrato.trim()) { setLocalError('El Nombre del Contrato es obligatorio.'); return }
    if (!data.numeroContrato.trim()) { setLocalError('Debe asignar un Número identificador al contrato.'); return }

    if (editingContrato) {
      patch(`/dashboard/contratos/update/${editingContrato.id}`, {
        preserveScroll: true,
        onSuccess: () => setModalOpen(false)
      })
    } else {
      post('/dashboard/contratos/store', {
        preserveScroll: true,
        onSuccess: () => setModalOpen(false)
      })
    }
  }

  const handleCloneSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    cloneForm.post(`/dashboard/contratos/duplicar/${cloneForm.data.id}`, {
      preserveScroll: true,
      onSuccess: () => setCloneModalOpen(false)
    })
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      
      {/* CABECERA */}
      <div className="flex items-center justify-between bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="bg-blue-100 p-4 rounded-2xl text-blue-600">
            <FileSpreadsheet size={32} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 uppercase tracking-[0.2em]">Gestion de Contratos</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
              Crear, Consultar, Duplicar, Editar o Borrar contratos.
            </p>
          </div>
        </div>
        <button 
          onClick={handleOpenModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center gap-3 transition-all active:scale-95 shadow-lg"
        >
          <Plus size={18} /> Nuevo Contrato
        </button>
      </div>

      {/* LISTADO DINÁMICO */}
      <div className="space-y-6">
        {contratos.length === 0 ? (
          <div className="bg-white p-16 rounded-[2.5rem] text-center border-2 border-dashed border-slate-200 text-slate-400 font-bold uppercase text-xs tracking-widest">
            No se encontraron contratos en la base de datos actualmente.
          </div>
        ) : (
          contratos.map((c) => {
            const isExpanded = expandedContratoId === c.id
            
            const nombreContrato = c.nombreContrato
            const numeroContrato = c.numeroContrato
            const calculoDemora = c.calculoDemora
            const diaInicio = c.diaInicio
            const haySeguro = c.haySeguro
            const hayDeposito = c.hayDeposito
            const hayRecoveryFee = c.hayRecoveryFee
            
            const gastosBl = c.grupoGasto?.detalles || []
            const condicionesEquipo = c.condicionesEquipo || []
            const gastosEquipo = condicionesEquipo[0]?.grupoGasto?.detalles || []

            return (
              <div key={c.id} className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                
                {/* FILA DE RESUMEN PRINCIPAL (CON BOTONERA) */}
                <div onClick={() => toggleExpand(c.id)} className={`p-8 flex items-center justify-between gap-6 transition-colors cursor-pointer select-none ${isExpanded ? 'bg-slate-50/80 border-b border-slate-100' : 'hover:bg-slate-50/50'}`}>
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Nombre Contrato</span>
                      <span className="text-base font-black text-slate-800 uppercase mt-1 block">
                        {nombreContrato} <span className="text-blue-600 font-extrabold">#{numeroContrato}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Naviera</span>
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-2 mt-2 bg-white px-3 py-1.5 rounded-xl border shadow-sm w-fit">
                        <Anchor size={14} className="text-blue-500" />
                        {c.naviera?.nombre || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Consolidador</span>
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-2 mt-2 bg-white px-3 py-1.5 rounded-xl border shadow-sm w-fit">
                        <Briefcase size={14} className="text-amber-500" />
                        {c.consolidador?.nombre || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Referencia</span>
                      <span className="text-xs font-bold text-slate-500 italic block mt-2 truncate max-w-[250px]">
                        {c.referencia || 'Sin descripción guardada'}
                      </span>
                    </div>
                  </div>

                  {/* BOTONERA LATERAL */}
                  <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                    <button onClick={() => openEditModal(c)} className="p-2.5 text-blue-600 bg-blue-50/50 hover:bg-blue-100 rounded-xl transition-all" title="Editar"><Edit2 size={16}/></button>
                    <button onClick={() => openCloneModal(c)} className="p-2.5 text-emerald-600 bg-emerald-50/50 hover:bg-emerald-100 rounded-xl transition-all" title="Copiar Contrato"><Copy size={16}/></button>
                    <button onClick={() => handleDelete(c)} className="p-2.5 text-rose-600 bg-rose-50/50 hover:bg-rose-100 rounded-xl transition-all" title="Eliminar"><Trash2 size={16}/></button>
                    <div className={`ml-2 p-2.5 rounded-full border transition-all ${isExpanded ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>
                </div>

                {/* DETALLE PROFUNDO ACORDEÓN */}
                {isExpanded && (
                  <div className="p-8 bg-slate-50/30 space-y-8 animate-in fade-in zoom-in-98 duration-300">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* PARÁMETROS DEL CONTRATO AUTOMATIZADOS */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <h4 className="text-[11px] font-black uppercase text-blue-600 tracking-widest border-b pb-3 flex items-center gap-2">
                          <HelpCircle size={15} /> Parámetros del Contrato
                        </h4>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs font-bold text-slate-600">
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Calculo Demora</span>
                            <span className="text-slate-900 font-extrabold uppercase">{calculoDemora}</span>
                          </div>
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Moneda</span>
                            <span className="text-slate-900 font-extrabold uppercase">{c.moneda}</span>
                          </div>
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Día Inicio Demora</span>
                            <span className="text-slate-900 font-extrabold">{diaInicio}</span>
                          </div>
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Seguro Contenedor</span>
                            <span className={haySeguro ? "text-emerald-600 font-black uppercase" : "text-slate-400 font-black uppercase"}>{haySeguro ? 'SÍ' : 'NO'}</span>
                          </div>
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Deposito Garantía</span>
                            <span className={hayDeposito ? "text-emerald-600 font-black uppercase" : "text-slate-400"}>{hayDeposito ? 'SÍ' : 'NO'}</span>
                          </div>
                          <div className="border-b pb-1.5 border-slate-100">
                            <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider mb-0.5">Recovery Fee</span>
                            <span className={hayRecoveryFee ? "text-emerald-600 font-black uppercase" : "text-slate-400"}>{hayRecoveryFee ? 'SÍ' : 'NO'}</span>
                          </div>
                        </div>
                      </div>

                      {/* GASTOS BL */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h4 className="text-[11px] font-black uppercase text-blue-600 tracking-widest border-b pb-3 mb-4 flex items-center gap-2">
                          <FileText size={15} /> Gastos a Nivel de BL
                        </h4>
                        <div className="grid grid-cols-1 gap-2.5 max-h-[180px] overflow-y-auto pr-1">
                          {gastosBl.length > 0 ? (
                            gastosBl.map((d: any) => (
                              <div key={d.id} className="flex justify-between items-center bg-slate-50/70 p-3 rounded-xl border border-slate-100 text-xs font-bold">
                                <span className="text-slate-700">{d.concepto}</span>
                                <span className="text-slate-900 font-black flex items-center gap-1">
                                  ${Number(d.monto).toFixed(2)}
                                  <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-bold ml-1.5">
                                    +{(Number(d.iva) * 100).toFixed(0)}% IVA
                                  </span>
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs italic text-slate-400 text-center p-4">Este contrato no registra gastos administrativos por BL.</p>
                          )}
                        </div>
                      </div>

                      {/* GASTOS EQUIPO */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <h4 className="text-[11px] font-black uppercase text-blue-600 tracking-widest border-b pb-3 mb-4 flex items-center gap-2">
                          <Layers size={15} /> Gastos a Nivel de Equipo
                        </h4>
                        <div className="grid grid-cols-1 gap-2.5 max-h-[180px] overflow-y-auto pr-1">
                          {gastosEquipo.length > 0 ? (
                            gastosEquipo.map((d: any) => (
                              <div key={d.id} className="flex justify-between items-center bg-slate-50/70 p-3 rounded-xl border border-slate-100 text-xs font-bold">
                                <span className="text-slate-700">{d.concepto}</span>
                                <span className="text-slate-900 font-black flex items-center gap-1">
                                  ${Number(d.monto).toFixed(2)}
                                  <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-bold ml-1.5">
                                    +{(Number(d.iva) * 100).toFixed(0)}% IVA
                                  </span>
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs italic text-slate-400 text-center p-4">Este contrato no registra gastos operativos fijos.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* MATRIZ INFERIOR TABULAR */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                      <h4 className="text-[11px] font-black uppercase text-blue-600 tracking-widest border-b pb-3 flex items-center gap-2">
                        <Layers size={15} /> Condiciones por Tipo de Equipo
                      </h4>
                      <div className="overflow-hidden border border-slate-100 rounded-2xl">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-slate-50/80 text-slate-400 uppercase text-[9px] font-black tracking-widest border-b border-slate-100">
                            <tr>
                              <th className="p-4 pl-6">Tipo de Equipo</th>
                              <th className="p-4 text-center">Días Libres</th>
                              <th className="p-4 text-center">Intervalo</th>
                              <th className="p-4 text-center">Demora</th>
                              <th className="p-4 text-center">Seguro</th>
                              <th className="p-4 pr-6 text-right">Codigo Factura</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs font-bold text-slate-700 divide-y divide-slate-50">
                            {condicionesEquipo.length > 0 ? (
                              condicionesEquipo.map((ce: any) => (
                                <tr key={ce.id} className="hover:bg-slate-50/40 transition-colors">
                                  <td className="p-4 pl-6">
                                    <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border border-blue-100">
                                      {ce.tipoEquipo?.siglas || 'N/A'}
                                    </span>
                                  </td>
                                  <td className="p-4 text-center text-slate-900 font-extrabold">{ce.diasLibres} Días</td>
                                  <td className="p-4 text-center"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[11px]">Días {ce.intervalo}</span></td>
                                  <td className="p-4 text-center text-emerald-600 font-black text-sm">${Number(ce.montoDemoraDiaria).toFixed(2)}</td>
                                  <td className="p-4 text-center text-slate-800">
                                    {Number(ce.montoSeguro) > 0 ? (
                                      <span className="flex items-center justify-center gap-1 text-blue-600 font-extrabold">
                                        <ShieldCheck size={13}/> ${Number(ce.montoSeguro).toFixed(2)}
                                      </span>
                                    ) : (
                                      <span className="text-slate-300 font-normal italic">No aplica</span>
                                    )}
                                  </td>
                                  <td className="p-4 pr-6 text-right font-mono text-[11px] text-slate-400 tracking-tight">{ce.codigoFactura}</td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan={6} className="p-6 text-center italic text-slate-400">No se encontraron condiciones por tipo de equipo en este contrato.</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* --- MODAL PRINCIPAL: CREAR / EDITAR CONTRATO --- */}
      {modalOpen && mounted && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Cabecera del Modal */}
            <div className="bg-blue-600 p-6 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {editingContrato ? <Edit2 size={22} /> : <FileSpreadsheet size={22} />}
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest">{editingContrato ? 'Modificar Contrato Existente' : 'Crear Nuevo Contrato Maestro'}</h3>
                  <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider mt-0.5">Ingreso de tarifas fijas y escalas operativas</p>
                </div>
              </div>
              <button onClick={() => setModalOpen(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Alerta de Errores Segura con Number Cast para evitar Crashes */}
            {(localError || Object.keys(errors).length > 0) && (
              <div className="bg-rose-50 border-b border-rose-100 p-4 text-rose-600 text-xs font-black uppercase tracking-widest flex items-center gap-3 shrink-0">
                <AlertCircle size={18} />
                {localError || errors.numeroContrato || (errors as any).error || "Corrige los errores antes de continuar."}
              </div>
            )}

            <form onKeyDown={handleKeyDown} onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
              
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/60 space-y-4">
                <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-2">Datos de Identificación</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Naviera*</label>
                    <select required value={data.navieraId} onChange={e => setData('navieraId', e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-bold outline-none focus:border-blue-500">
                      <option value="">Seleccione la naviera...</option>
                      {navieras.map(n => <option key={n.id} value={n.id}>{n.nombre}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Consolidador*</label>
                    <select required value={data.consolidadorId} onChange={e => setData('consolidadorId', e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-bold outline-none focus:border-blue-500">
                      <option value="">Seleccione el consolidador...</option>
                      {consolidadores.map(co => <option key={co.id} value={co.id}>{co.nombre}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Nombre Contrato*</label>
                    <input type="text" required placeholder="Ej: DHL/MSC/BASE" value={data.nombreContrato} onChange={e => setData('nombreContrato', e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-bold outline-none focus:border-blue-500 placeholder-slate-300" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Numero Contrato*</label>
                    <input type="text" required placeholder="Ej: 809" value={data.numeroContrato} onChange={e => setData('numeroContrato', e.target.value)} className={`w-full bg-white border rounded-xl p-3.5 text-xs font-bold outline-none placeholder-slate-300 ${errors.numeroContrato ? 'border-rose-500' : 'border-slate-200 focus:border-blue-500'}`} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="md:col-span-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Referencia</label>
                    <input type="text" placeholder="Ej: 7 DIAS LIBRES (MSC)" value={data.referencia} onChange={e => setData('referencia', e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-xs font-bold outline-none focus:border-blue-500 placeholder-slate-300" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-blue-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Percent size={12}/> IVA Global %</label>
                    <input type="number" required placeholder="16" value={data.ivaGlobal} onChange={e => setData('ivaGlobal', e.target.value)} onWheel={e => e.currentTarget.blur()} className="w-full bg-blue-50/50 border border-blue-200 rounded-xl p-3.5 text-xs font-black text-blue-600 outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-slate-200 p-5 rounded-3xl space-y-4 bg-white shadow-sm">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-700 border-b pb-2 flex items-center gap-1.5"><FileText size={14}/> Gastos a Nivel de BL</h4>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Concepto del Gasto" value={tempGastoBl.concepto} onChange={e => setTempGastoBl({...tempGastoBl, concepto: e.target.value})} className="flex-1 bg-slate-50 border rounded-xl p-2.5 text-xs font-bold outline-none" />
                    <input type="number" placeholder="Monto $" value={tempGastoBl.monto} onChange={e => setTempGastoBl({...tempGastoBl, monto: e.target.value})} className="w-24 bg-slate-50 border rounded-xl p-2.5 text-xs font-bold outline-none" />
                    <button type="button" onClick={addGastoBl} className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl font-black text-sm shadow-sm transition-colors">+</button>
                  </div>
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {data.gastosBl.map((g, i) => (
                      <div key={i} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 border border-slate-100">
                        <span>{g.concepto}</span>
                        <span className="text-slate-900 font-extrabold flex items-center gap-2">${Number(g.monto).toFixed(2)} <button type="button" onClick={() => setData('gastosBl', data.gastosBl.filter((_, idx) => idx !== i))} className="text-rose-500 hover:text-rose-700"><X size={14}/></button></span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 p-5 rounded-3xl space-y-4 bg-white shadow-sm">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-700 border-b pb-2 flex items-center gap-1.5"><Layers size={14}/> Gastos a Nivel de Equipo</h4>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Concepto del Gasto" value={tempGastoEq.concepto} onChange={e => setTempGastoEq({...tempGastoEq, concepto: e.target.value})} className="flex-1 bg-slate-50 border rounded-xl p-2.5 text-xs font-bold outline-none" />
                    <input type="number" placeholder="Monto $" value={tempGastoEq.monto} onChange={e => setTempGastoEq({...tempGastoEq, monto: e.target.value})} className="w-24 bg-slate-50 border rounded-xl p-2.5 text-xs font-bold outline-none" />
                    <button type="button" onClick={addGastoEquipo} className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-xl font-black text-sm shadow-sm transition-colors">+</button>
                  </div>
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {data.gastosEquipo.map((g, i) => (
                      <div key={i} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 border border-slate-100">
                        <span>{g.concepto}</span>
                        <span className="text-slate-900 font-extrabold flex items-center gap-2">${Number(g.monto).toFixed(2)} <button type="button" onClick={() => setData('gastosEquipo', data.gastosEquipo.filter((_, idx) => idx !== i))} className="text-rose-500 hover:text-rose-700"><X size={14}/></button></span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 p-6 rounded-3xl bg-white shadow-sm space-y-4">
                <h4 className="text-[11px] font-black uppercase text-blue-600 tracking-wider flex items-center gap-1.5"><Layers size={15}/> Configurar Escalas Operativas y Demoras</h4>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Tipo de Equipo</label>
                    <select value={tempCondicion.tipoEquipoId} onChange={e => setTempCondicion({...tempCondicion, tipoEquipoId: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none">
                      <option value="">Seleccione...</option>
                      {tipoEquipos.map(t => <option key={t.id} value={t.id}>{t.siglas}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Días Libres Base</label>
                    <input type="number" placeholder="Ej: 7" value={tempCondicion.diasLibres} onChange={e => setTempCondicion({...tempCondicion, diasLibres: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Rango Intervalo</label>
                    <input type="text" placeholder="Ej: 1-5" value={tempCondicion.intervalo} onChange={e => setTempCondicion({...tempCondicion, intervalo: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Tarifa Demora Diaria</label>
                    <input type="number" placeholder="Monto $" value={tempCondicion.montoDemoraDiaria} onChange={e => setTempCondicion({...tempCondicion, montoDemoraDiaria: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Costo Seguro Cntr.</label>
                    <div className="flex gap-2">
                      <input type="number" placeholder="Monto $" value={tempCondicion.montoSeguro} onChange={e => setTempCondicion({...tempCondicion, montoSeguro: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold outline-none" />
                      <button type="button" onClick={addCondicion} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 rounded-lg font-black text-xs shadow-sm transition-colors">+</button>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 font-black text-slate-400 uppercase text-[9px] tracking-wider border-b">
                      <tr>
                        <th className="p-3 pl-4">Tipo Contenedor</th>
                        <th className="p-3 text-center">Días Libres</th>
                        <th className="p-3 text-center">Intervalo Escala</th>
                        <th className="p-3 text-center">Tarifa Demora</th>
                        <th className="p-3 text-center">Costo Seguro</th>
                        <th className="p-3 pr-4 text-right">Remover</th>
                      </tr>
                    </thead>
                    <tbody className="font-bold text-slate-600">
                      {data.condiciones.map((c, idx) => (
                        <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50">
                          <td className="p-3 pl-4"><span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-black border border-blue-100">{c.tipoEquipoSiglas}</span></td>
                          <td className="p-3 text-center text-slate-800">{c.diasLibres} Días</td>
                          <td className="p-3 text-center"><span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px]">Días {c.intervalo}</span></td>
                          <td className="p-3 text-center text-emerald-600 font-extrabold">${Number(c.montoDemoraDiaria).toFixed(2)}</td>
                          <td className="p-3 text-center text-blue-600 font-extrabold">${Number(c.montoSeguro).toFixed(2)}</td>
                          <td className="p-3 pr-4 text-right"><button type="button" onClick={() => setData('condiciones', data.condiciones.filter((_, i) => i !== idx))} className="text-rose-500 hover:text-rose-700"><X size={14}/></button></td>
                        </tr>
                      ))}
                      {data.condiciones.length === 0 && (
                        <tr>
                          <td colSpan={6} className="p-4 text-center italic text-slate-400 text-[10px] uppercase">
                            No has agregado ninguna escala de contenedores al contrato todavía.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 flex gap-4 shrink-0">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-4 text-[11px] font-black uppercase text-slate-400 hover:text-slate-600 transition-colors tracking-widest bg-slate-100 rounded-2xl">
                  Cancelar Operación
                </button>
                <button type="submit" disabled={processing} className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50">
                  {editingContrato ? 'Guardar Cambios del Contrato' : 'Confirmar Guardado Contrato Maestro'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* --- MODAL SECUNDARIO: CLONAR CONTRATO --- */}
      {cloneModalOpen && mounted && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-emerald-600 p-6 text-white flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2"><Copy size={16}/> Clonación Rápida</h3>
              <button onClick={() => setCloneModalOpen(false)} className="bg-white/20 p-1.5 rounded-full hover:bg-white/30"><X size={14}/></button>
            </div>
            
            {(cloneForm.errors.numeroContrato || (cloneForm.errors as any).error) && (
              <div className="bg-rose-50 border-b border-rose-100 p-3 text-rose-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <AlertCircle size={14} /> {cloneForm.errors.numeroContrato || (cloneForm.errors as any).error}
              </div>
            )}

            <form onSubmit={handleCloneSubmit} className="p-6 space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2.5 text-blue-700 text-[11px] font-medium leading-relaxed">
                <HelpCircle size={18} className="shrink-0 mt-0.5 text-blue-500" />
                <p>Se copiarán exactamente todos los gastos y escalas operativas del contrato base hacia este nuevo.</p>
              </div>
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nombre de la Nueva Copia*</label>
                <input type="text" required value={cloneForm.data.nombreContrato} onChange={e => cloneForm.setData('nombreContrato', e.target.value)} className="w-full bg-slate-50 border rounded-lg p-2.5 text-xs font-bold outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nuevo Código (Número Contrato)*</label>
                <input type="text" required placeholder="Ej: 1023-B" value={cloneForm.data.numeroContrato} onChange={e => cloneForm.setData('numeroContrato', e.target.value)} className={`w-full bg-slate-50 border rounded-lg p-2.5 text-xs font-bold outline-none focus:border-emerald-500 ${cloneForm.errors.numeroContrato ? 'border-rose-500' : ''}`} />
              </div>
              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setCloneModalOpen(false)} className="flex-1 py-2 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600">Cancelar</button>
                <button type="submit" disabled={cloneForm.processing} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest disabled:opacity-50 shadow-md">Clonar Contrato</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

    </div>
  )
}