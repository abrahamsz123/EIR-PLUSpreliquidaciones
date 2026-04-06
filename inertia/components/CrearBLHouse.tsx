import { useState } from 'react'
import { UserPlus, Save, Plus, FileText, Undo2, ShieldPlus } from 'lucide-react'
import { Link, useForm } from '@inertiajs/react'
import ModalCrearEmbarcador from './CrearEmbarcador'
import ModalCrearConsignatario from './CrearConsignatario'
import ModalCrearConsolidador from './CrearConsolidador'

export default function FormularioCrearBLHouse({ blMaster, entidades }: any) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isModalConsignatarioOpen, setIsModalConsignatarioOpen] = useState(false)
  const [isModalConsolidadorOpen, setIsModalConsolidadorOpen] = useState(false)
  
  const { data, setData, post, processing, errors } = useForm({
    blMasterId: blMaster?.id,
    codigoBl: '',
    embarcadorId: '',
    consignatarioId: '',
    consolidadorId: '', // Campo para la base de datos
    puertoEmbarqueId: blMaster?.puertoEmbarqueId || '', 
    puertoNombre: blMaster?.puerto?.nombre || '',
    fechaAtraque: blMaster?.fechaAtraque || '', 
    fechaFinOperaciones: blMaster?.fechaFinOperaciones || '',
    referencia: '' 
  })
  
  const labelStyle = "block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide"
  const inputStyle = "w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 disabled:bg-gray-50 transition-all"
  const selectStyle = "w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 cursor-pointer"
  const inheritedStyle = `${inputStyle} cursor-not-allowed font-semibold text-blue-600`
  
  // Estilo idéntico para los tres botones de creación rápida
  const btnCrearStyle = "text-white px-5 py-2.5 rounded-md font-bold transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-sm border-b-2 active:border-b-0"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/bl-house/store')
  }

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans text-gray-700">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3 text-white">
        <FileText size={26} strokeWidth={2.5} />
        <h2 className="font-bold text-xl uppercase tracking-wider text-white">
          Nuevo BL House - Master {blMaster?.codigoBl}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-7">
        
        {/* FILA 1: CODIGO BL Y EMBARCADOR */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <label className={labelStyle}>Codigo BL *</label>
            <input 
              type="text" 
              value={data.codigoBl} 
              onChange={e => setData('codigoBl', e.target.value.toUpperCase())} 
              className={`${inputStyle} ${errors.codigoBl ? 'border-red-500' : ''}`} 
              required 
            />
            {errors.codigoBl && <p className="text-red-500 text-xs mt-1 font-bold italic">{errors.codigoBl}</p>}
          </div>
          <div>
            <label className={labelStyle}>Embarcador *</label>
            <div className="flex gap-3">
              <select className={selectStyle} value={data.embarcadorId} onChange={e => setData('embarcadorId', e.target.value)} required>
                <option value="" disabled>Seleccione embarcador...</option>
                {entidades?.filter((e: any) => e.tipoEntidad === 'EMBARCADOR').map((e: any) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
              <button type="button" onClick={() => setIsModalOpen(true)} className={`${btnCrearStyle} bg-[#48bb78] border-green-700 hover:bg-green-600`}>
                <UserPlus size={20} /> <span>Crear Embarcador</span>
              </button>
            </div>
          </div>
        </div>

        {/* FILA 2: CONSIGNATARIO Y CONSOLIDADOR (NUEVO) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <label className={labelStyle}>Consignatario *</label>
            <div className="flex gap-3">
              <select className={selectStyle} value={data.consignatarioId} onChange={e => setData('consignatarioId', e.target.value)} required>
                <option value="" disabled>Seleccione consignatario...</option>
                {entidades?.filter((e: any) => e.tipoEntidad === 'CONSIGNATARIO').map((e: any) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
              <button type="button" onClick={() => setIsModalConsignatarioOpen(true)} className={`${btnCrearStyle} bg-[#00a8a8] border-teal-700 hover:bg-teal-600`}>
                <Plus size={20} /> <span>Crear Consignatario</span>
              </button>
            </div>
          </div>
          <div>
            <label className={labelStyle}>Consolidador (NVOCC) *</label>
            <div className="flex gap-3">
              <select className={selectStyle} value={data.consolidadorId} onChange={e => setData('consolidadorId', e.target.value)} required>
                <option value="" disabled>Seleccione consolidador...</option>
                {entidades?.filter((e: any) => e.tipoEntidad === 'CONSOLIDADOR').map((e: any) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
              <button type="button" onClick={() => setIsModalConsolidadorOpen(true)} className={`${btnCrearStyle} bg-[#e67e22] border-orange-700 hover:bg-orange-600`}>
                <ShieldPlus size={20} /> <span>Crear Consolidador</span>
              </button>
            </div>
          </div>
        </div>

        {/* FILA 3: DATOS HEREDADOS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <label className={labelStyle}>Puerto Embarque (Heredado)</label>
            <input type="text" value={data.puertoNombre} readOnly className={inheritedStyle} />
          </div>
          <div>
            <label className={labelStyle}>Fecha Atraque (Heredado)</label>
            <input type="text" value={data.fechaAtraque} readOnly className={inheritedStyle} />
          </div>
          <div>
            <label className={labelStyle}>Fin Operaciones (Heredado)</label>
            <input type="text" value={data.fechaFinOperaciones} readOnly className={inheritedStyle} />
          </div>
        </div>

        {/* FILA 4: REFERENCIA */}
        <div>
          <label className={labelStyle}>Referencia</label>
          <input 
            type="text" 
            value={data.referencia} 
            onChange={e => setData('referencia', e.target.value)} 
            className={`${inputStyle} font-mono text-xs bg-gray-50`} 
          />
        </div>

        {/* BOTONES DE ACCIÓN */}
        <div className="pt-4 flex justify-between items-center px-16">
          <Link href={`/dashboard/bl-master/detalle/${blMaster?.id}`} className="bg-gray-500 text-white px-10 py-3 rounded-xl font-bold hover:bg-gray-600 transition-all shadow-md flex items-center gap-2 uppercase text-sm">
            <Undo2 size={20} /> Volver al BL Master
          </Link>
          <button 
            type="submit" 
            disabled={processing} 
            className="bg-[#1d63b8] text-white px-12 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2 uppercase text-sm border-b-4 border-blue-900 active:border-b-0 disabled:opacity-50"
          >
            <Save size={20} /> {processing ? 'Guardando...' : 'Crear BL House'}
          </button>
        </div>
      </form>

      {/* MODALES */}
      <ModalCrearEmbarcador isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <ModalCrearConsignatario isOpen={isModalConsignatarioOpen} onClose={() => setIsModalConsignatarioOpen(false)} />
      <ModalCrearConsolidador isOpen={isModalConsolidadorOpen} onClose={() => setIsModalConsolidadorOpen(false)} />
    </div>
  )
}