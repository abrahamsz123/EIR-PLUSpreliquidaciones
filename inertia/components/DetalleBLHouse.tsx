import { useState, useEffect } from 'react'
import { 
  FileText, Settings, Anchor, PencilLine, Plus, Book, 
  FileSignature, DollarSign, Package, CheckCircle2 
} from 'lucide-react'
import { Link, usePage } from '@inertiajs/react' // Agregamos usePage
import AsignarEquiposModal from './AsignarEquipos' 
import AsignarContratoModal from './AsignarContrato' 
import DetalleGastosBL from './DetalleGastosBL' 
import VerCondicionesPorEquipoModal from './VerCondicionesPorEquipo'

export default function DetalleBLHouse({ blHouse, equiposDisponibles, equiposAsignados, contratosCompatibles }: any) {
  const { flash }: any = usePage().props // Capturamos los mensajes de Adonis
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAsignarModalOpen, setIsAsignarModalOpen] = useState(false)
  const [isContractMenuOpen, setIsContractMenuOpen] = useState(false)
  const [isAsignarContratoOpen, setIsAsignarContratoOpen] = useState(false)
  const [isDetalleGastosOpen, setIsDetalleGastosOpen] = useState(false)
  const [isVerPorEquipoOpen, setIsVerPorEquipoOpen] = useState(false)
  const [showFlash, setShowFlash] = useState(false)

  // Lógica para mostrar la notificación de éxito
  useEffect(() => {
    if (flash?.success) {
      setShowFlash(true)
      const timer = setTimeout(() => setShowFlash(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [flash])

  const labelStyle = "text-gray-500 font-bold text-[10px] uppercase tracking-widest mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] uppercase"
  const emptyValueStyle = "text-gray-400 font-medium text-sm italic"

  const contrato = blHouse.contrato

  return (
    <div className="space-y-6 relative">
      
      {/* NOTIFICACIÓN FLOTANTE (Para avisar si se borraron equipos) */}
      {showFlash && (
        <div className="fixed top-20 right-10 z-[200] bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-right-4">
          <CheckCircle2 size={20} />
          <p className="text-xs font-black uppercase tracking-wider">{flash.success}</p>
        </div>
      )}

      {/* CUADRO 1: INFORMACIÓN GENERAL (TU DISEÑO ORIGINAL) */}
      <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700 font-sans relative">
        <div className="bg-[#5192ca] py-2.5 px-6 flex justify-between items-center text-white relative">
          <div className="flex items-center gap-2">
            <FileText size={18} />
            <h1 className="font-bold text-sm uppercase tracking-wide">BL House - {blHouse.codigoBl}</h1>
          </div>
          <div className="relative">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`p-1 rounded-md transition-colors ${isMenuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}>
              <Settings size={18} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`} />
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 text-gray-700">
                <Link href={`/dashboard/viaje/detalle/${blHouse.master?.viajeId}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <Anchor size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Ver viaje asociado</span>
                </Link>
                <Link href={`/dashboard/bl-master/detalle/${blHouse.blMasterId}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <Book size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Ver BL Master asociado</span>
                </Link>
                <Link href={`/dashboard/bl-house/editar/${blHouse.id}`} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50" onClick={() => setIsMenuOpen(false)}>
                  <PencilLine size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Editar BL</span>
                </Link>
                <button onClick={() => { setIsMenuOpen(false); setIsAsignarModalOpen(true); }} className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group">
                  <Plus size={16} className="mr-3 text-gray-500" /> <span className="font-medium">Asignar Equipos</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="p-8 grid grid-cols-2 gap-x-12 gap-y-6">
          <div><p className={labelStyle}>Fecha Atraque</p><p className={valueStyle}>{blHouse.fechaAtraque}</p></div>
          <div><p className={labelStyle}>Fecha Fin Operaciones</p><p className={valueStyle}>{blHouse.fechaFinOperaciones}</p></div>
          <div><p className={labelStyle}>Puerto Embarque</p><p className={valueStyle}>{blHouse.puerto?.nombre}</p></div>
          <div><p className={labelStyle}>Puerto Descarga</p><p className={valueStyle}>{blHouse.master?.viaje?.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO - VEPBL' : 'LA GUAIRA - VELGU'}</p></div>
          <div><p className={labelStyle}>Embarcador</p><p className={valueStyle}>{blHouse.embarcador?.nombre}</p></div>
          <div><p className={labelStyle}>Naviera</p><p className={valueStyle}>{blHouse.master?.viaje?.naviera?.nombre}</p></div>
          <div><p className={labelStyle}>Consignatario</p><p className={valueStyle}>{blHouse.consignatario?.nombre}</p></div>
          <div><p className={labelStyle}>Referencia</p><p className={valueStyle}>{blHouse.referencia || '[Vacío]'}</p></div>
          <div><p className={labelStyle}>Status</p><p className="text-blue-600 font-bold text-sm uppercase">{blHouse.status}</p></div>
          <div><p className={labelStyle}>Creador</p><p className={valueStyle}>{blHouse.creador?.nombre}</p></div>
          <div className="col-span-2 pt-4 border-t border-gray-50">
            <p className={labelStyle}>Consolidador (NVOCC)</p>
            <p className="text-gray-600 font-medium text-sm uppercase mt-1">{blHouse.consolidador?.nombre || '[SIN CONSOLIDADOR ASIGNADO]'}</p>
          </div>
        </div>
      </div>

      {/* CUADRO 2: CONDICIONES BL */}
      <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700 font-sans mt-6">
        <div className="bg-[#4ebccf] py-2 px-6 flex justify-between items-center text-white relative">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-sm uppercase tracking-wide">Condiciones BL</h2>
          </div>
          <div className="relative">
            <button onClick={() => setIsContractMenuOpen(!isContractMenuOpen)} className={`p-1 rounded-md transition-colors ${isContractMenuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}>
              <Settings size={18} className={`transition-transform duration-300 ${isContractMenuOpen ? 'rotate-90' : ''}`} />
            </button>
            {isContractMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 text-gray-700">
                <button 
                  onClick={() => { setIsContractMenuOpen(false); if(contrato) setIsDetalleGastosOpen(true); }}
                  disabled={!contrato}
                  className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50 disabled:opacity-50"
                >
                  <DollarSign size={16} className="mr-3 text-gray-400" /> <span className="font-medium">Ver Detalles de Gastos a Nivel BL</span>
                </button>
                <button 
                  onClick={() => { setIsContractMenuOpen(false); if(contrato) setIsVerPorEquipoOpen(true); }}
                  disabled={!contrato}
                  className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 border-b border-gray-50 disabled:opacity-50"
                >
                  <Package size={16} className="mr-3 text-gray-400" /> <span className="font-medium">Ver Condiciones BL por Tipo de Equipo</span>
                </button>
                <button 
                  onClick={() => { setIsContractMenuOpen(false); setIsAsignarContratoOpen(true); }} 
                  className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group"
                >
                  <FileSignature size={16} className="mr-3 text-gray-400 group-hover:text-blue-500" /> 
                  <span className="font-medium">Asignar Contrato</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-4 gap-6">
            <div><p className={labelStyle}>Nombre Contrato</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.nombreContrato || '---'}</p></div>
            <div><p className={labelStyle}>#Contrato</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.numeroContrato || '---'}</p></div>
            <div><p className={labelStyle}>Referencia</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.referencia || '---'}</p></div>
            <div><p className={labelStyle}>Día Inicio Demora</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato ? contrato.diaInicio : '---'}</p></div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div><p className={labelStyle}>Seguro Contenedor</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato ? (contrato.haySeguro ? 'SÍ' : 'NO') : '---'}</p></div>
            <div><p className={labelStyle}>Deposito Garantía</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato ? (contrato.hayDeposito ? 'SÍ' : 'NO') : '---'}</p></div>
            <div><p className={labelStyle}>Recovery Fee</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato ? (contrato.hayRecoveryFee ? 'SÍ' : 'NO') : '---'}</p></div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div><p className={labelStyle}>Grupo de Gastos a Nivel de BL</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.grupoGasto?.nombre || '---'}</p></div>
            <div><p className={labelStyle}>Calculo Demora</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.calculoDemora || '---'}</p></div>
            <div><p className={labelStyle}>Moneda</p><p className={contrato ? valueStyle : emptyValueStyle}>{contrato?.moneda || '---'}</p></div>
          </div>
        </div>
      </div>

      {/* MODALES */}
      <AsignarEquiposModal isOpen={isAsignarModalOpen} onClose={() => setIsAsignarModalOpen(false)} blHouseId={blHouse.id} equiposDisponibles={equiposDisponibles} equiposAsignados={equiposAsignados} />
      <AsignarContratoModal isOpen={isAsignarContratoOpen} onClose={() => setIsAsignarContratoOpen(false)} houseId={blHouse.id} currentContratoId={blHouse.contratoId} contratos={contratosCompatibles} />
      <DetalleGastosBL isOpen={isDetalleGastosOpen} onClose={() => setIsDetalleGastosOpen(false)} contrato={contrato} />
      <VerCondicionesPorEquipoModal isOpen={isVerPorEquipoOpen} onClose={() => setIsVerPorEquipoOpen(false)} contrato={contrato} blHouseCodigo={blHouse.codigoBl} />
    </div>
  )
}