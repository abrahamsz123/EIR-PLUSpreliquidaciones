import { useState, useMemo, useRef, useEffect } from 'react'
import { UserPlus, ArrowLeft, Save, FileStack, Plus, ChevronDown, } from 'lucide-react'
import { Link, useForm } from '@inertiajs/react'
import ModalCrearEmbarcador from './CrearEmbarcador'
import ModalCrearPuerto from './CrearPuerto' 
import ModalCrearConsignatario from './CrearConsignatario'

export default function CrearBLMaster({ viaje, puertos, entidades }: any) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isModalPuertoOpen, setIsModalPuertoOpen] = useState(false)
  const [isModalConsignatarioOpen, setIsModalConsignatarioOpen] = useState(false)

  // Estados para el filtro de Puerto
  const [searchTermPuerto, setSearchTermPuerto] = useState('')
  const [isOpenPuerto, setIsOpenPuerto] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { data, setData, post, processing } = useForm({
    viajeId: viaje.id,
    codigoBl: '',
    embarcadorId: '',
    puertoEmbarqueId: '', 
    consignatarioId: '',
    fechaAtraque: viaje.fecha_atraque || viaje.fechaAtraque || '', 
    fechaFinOperaciones: '',
    referenciaViaje: '' 
  })

  // Lógica para cerrar el desplegable si se hace click afuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpenPuerto(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Filtrado de puertos según lo que el usuario escribe
  const filteredPuertos = useMemo(() => {
    if (!searchTermPuerto) return puertos
    return puertos?.filter((p: any) =>
      p.nombre.toLowerCase().includes(searchTermPuerto.toLowerCase())
    )
  }, [searchTermPuerto, puertos])

  // Obtener el nombre del puerto seleccionado para mostrarlo en el input
  const selectedPuertoNombre = useMemo(() => {
    const puerto = puertos?.find((p: any) => p.id === data.puertoEmbarqueId)
    return puerto ? puerto.nombre : ''
  }, [data.puertoEmbarqueId, puertos])

  const labelStyle = "block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide"
  const inputStyle = "w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 disabled:bg-gray-50 transition-all"
  const selectStyle = "w-full border border-gray-300 rounded-md px-4 py-2.5 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 cursor-pointer"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/dashboard/bl-master/store')
  }

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 font-sans">
      <div className="bg-[#1d63b8] py-4 px-6 flex items-center justify-center gap-3 text-white">
        <FileStack size={26} strokeWidth={2.5} />
        <h2 className="font-bold text-xl uppercase tracking-wider text-white">
          Nuevo BL Master - Viaje {viaje.codigo}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-7">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <label className={labelStyle}>Codigo BL *</label>
            <input 
              type="text" 
              value={data.codigoBl} 
              onChange={e => setData('codigoBl', e.target.value.toUpperCase())} 
              placeholder="Ej: HLCUME3250978688" 
              className={inputStyle} 
              required
            />
          </div>
          <div>
            <label className={labelStyle}>Embarcador *</label>
            <div className="flex gap-3">
              <select 
                className={selectStyle} 
                value={data.embarcadorId} 
                onChange={e => setData('embarcadorId', e.target.value)}
                required
              >
                <option value="" disabled>Seleccione embarcador...</option>
                {entidades?.filter((e: any) => e.tipoEntidad === 'EMBARCADOR').map((e: any) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
              <button 
                type="button"
                onClick={() => setIsModalOpen(true)} 
                className="bg-[#48bb78] text-white px-5 py-2.5 rounded-md font-bold hover:bg-green-600 transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-sm border-b-2 border-green-700 active:border-b-0"
              >
                <UserPlus size={20} /> 
                <span>Crear Embarcador</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className={labelStyle}>Puerto Embarque *</label>
            <div className="flex gap-3">
              {/* BUSCADOR FILTRABLE DE PUERTO */}
              <div className="relative flex-1" ref={dropdownRef}>
                <div className="relative">
                  <input
                    type="text"
                    className={inputStyle}
                    placeholder="Buscar puerto..."
                    value={isOpenPuerto ? searchTermPuerto : (selectedPuertoNombre || searchTermPuerto)}
                    onFocus={() => {
                      setIsOpenPuerto(true)
                      setSearchTermPuerto('')
                    }}
                    onChange={(e) => setSearchTermPuerto(e.target.value.toUpperCase())}
                  />
                  <ChevronDown 
                    size={18} 
                    className={`absolute right-3 top-3 text-gray-400 transition-transform ${isOpenPuerto ? 'rotate-180' : ''}`}
                  />
                </div>

                {isOpenPuerto && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-xl max-h-60 overflow-y-auto">
                    {filteredPuertos.length > 0 ? (
                      filteredPuertos.map((p: any) => (
                        <div
                          key={p.id}
                          className="px-4 py-2.5 hover:bg-blue-600 hover:text-white cursor-pointer text-gray-700 font-medium transition-colors"
                          onClick={() => {
                            setData('puertoEmbarqueId', p.id)
                            setSearchTermPuerto(p.nombre)
                            setIsOpenPuerto(false)
                          }}
                        >
                          {p.nombre}
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-gray-500 italic">No se encontraron resultados</div>
                    )}
                  </div>
                )}
              </div>
              
              <button 
                type="button"
                onClick={() => setIsModalPuertoOpen(true)}
                className="bg-[#48bb78] text-white px-5 py-2.5 rounded-md font-bold hover:bg-green-600 transition-all flex items-center shadow-sm text-sm border-b-2 border-green-700 active:border-b-0"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
          <div>
            <label className={labelStyle}>Consignatario *</label>
            <div className="flex gap-3">
                <select 
                className={selectStyle} 
                value={data.consignatarioId}
                onChange={e => setData('consignatarioId', e.target.value)}
                required
                >
                <option value="" disabled>Seleccione consignatario...</option>
                {entidades?.filter((e: any) => e.tipoEntidad === 'CONSIGNATARIO').map((e: any) => (
                    <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
                </select>
                <button 
                type="button"
                onClick={() => setIsModalConsignatarioOpen(true)} 
                className="bg-[#48bb78] text-white px-5 py-2.5 rounded-md font-bold hover:bg-green-600 transition-all flex items-center gap-2 whitespace-nowrap shadow-sm text-sm border-b-2 border-green-700 active:border-b-0"
                >
                <Plus size={20} /> 
                <span>Crear Consignatario</span>
                </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className={labelStyle}>Fecha de Atraque (Heredado)*</label>
            <input 
              type="date" 
              value={data.fechaAtraque} 
              readOnly 
              className={`${inputStyle} cursor-not-allowed font-semibold text-blue-600`} 
            />
          </div>
          <div>
            <label className={labelStyle}>Fecha Fin de Operaciones *</label>
            <input 
              type="date" 
              value={data.fechaFinOperaciones} 
              onChange={e => setData('fechaFinOperaciones', e.target.value)} 
              className={inputStyle} 
              required
            />
          </div>
        </div>

        <div>
          <label className={labelStyle}>Referencia</label>
          <input 
            type="text" 
            value={data.referenciaViaje} 
            onChange={e => setData('referenciaViaje', e.target.value)}
            className={`${inputStyle} font-mono text-xs bg-gray-50`} 
            placeholder=""
          />
        </div>

        <div className="pt-4 flex justify-between items-center px-16">
          <Link 
            href={`/dashboard/viaje/detalle/${viaje.id}`} 
            className="bg-gray-500 text-white px-10 py-3 rounded-xl font-bold hover:bg-gray-600 transition-all shadow-md flex items-center gap-2 uppercase text-sm"
          >
            <ArrowLeft size={20} /> Volver al viaje
          </Link>
          <button 
            type="submit"
            disabled={processing}
            className="bg-[#1d63b8] text-white px-12 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2 uppercase text-sm border-b-4 border-blue-900 active:border-b-0 disabled:opacity-50"
          >
            <Save size={20} /> {processing ? 'Guardando...' : 'Crear BL'}
          </button>
        </div>
      </form>

      <ModalCrearEmbarcador isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <ModalCrearPuerto isOpen={isModalPuertoOpen} onClose={() => setIsModalPuertoOpen(false)} />
      <ModalCrearConsignatario 
        isOpen={isModalConsignatarioOpen} 
        onClose={() => setIsModalConsignatarioOpen(false)} 
      />
    </div>
  )
}