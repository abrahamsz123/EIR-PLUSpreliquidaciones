import { useState } from 'react'
// Añadimos 'X' al final de la lista de iconos para corregir el error
import { Settings, FileText, Anchor, PencilLine, Plus, Home, X } from 'lucide-react'
import { Link, router } from '@inertiajs/react' 
import CrearEquipo from './CrearEquipo'
import ConfirmacionSiNo from './ConfirmacionSiNo'
 // Importamos tu archivo con el nombre nuevo

export default function DetalleBLMaster({ blMaster, tipoEquipos }: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isModalEquipoOpen, setIsModalEquipoOpen] = useState(false)
  
  // --- NUEVOS ESTADOS PARA LA ANULACIÓN ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [equipoToDelete, setEquipoToDelete] = useState<any>(null)

  const labelStyle = "text-gray-500 font-bold text-xs uppercase tracking-tight mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] italic"

  // Función para abrir el modal de confirmación
  const openDeleteModal = (equipo: any) => {
    setEquipoToDelete(equipo)
    setIsDeleteModalOpen(true)
  }

  // Función que ejecuta el borrado real en la BDD
  const handleAnularEquipo = () => {
    if (equipoToDelete) {
      router.delete(`/dashboard/equipos/${equipoToDelete.id}`, {
        onSuccess: () => {
          setIsDeleteModalOpen(false)
          setEquipoToDelete(null)
        },
        preserveScroll: true
      })
    }
  }

  return (
    <div className="font-sans relative">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* LADO IZQUIERDO: INFORMACIÓN DEL BL MASTER */}
        <div className="flex-[1.2] bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700">
          <div className="bg-[#1d63b8] py-2.5 px-6 flex justify-between items-center text-white relative">
            <div className="flex items-center gap-2">
              <FileText size={18} />
              <h2 className="font-bold text-sm tracking-wide uppercase">
                BL Master - <span className="uppercase">{blMaster?.codigoBl}</span>
              </h2>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`p-1 rounded-md transition-colors ${isMenuOpen ? 'bg-white/20' : 'hover:bg-white/10'}`}
              >
                <Settings size={18} className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : ''}`} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-md shadow-xl border border-gray-200 z-50 py-1 animate-in fade-in zoom-in-95 duration-100 text-gray-700">
                  
                  {/* VER VIAJE ASOCIADO */}
                  <Link 
                    href={`/dashboard/viaje/detalle/${blMaster?.viajeId}`} 
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50" 
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Anchor size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Ver viaje asociado</span>
                  </Link>

                  {/* EDITAR BL (ACTUALIZADO A LINK) */}
                  <Link 
                    href={`/dashboard/bl-master/editar/${blMaster?.id}`} 
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <PencilLine size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Editar BL</span>
                  </Link>

                  {/* CREAR EQUIPO */}
                  <button 
                    onClick={() => { setIsMenuOpen(false); setIsModalEquipoOpen(true); }}
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group border-b border-gray-50"
                  >
                    <Plus size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear Equipo</span>
                  </button>

                  {/* CREAR BL HOUSE */}
                  <Link 
                    href={`/dashboard/bl-master/${blMaster?.id}/crear-bl-house`} 
                    className="w-full flex items-center px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors group"
                    onClick={() => setIsMenuOpen(false)}
                  > 
                    <FileText size={16} className="mr-3 text-gray-500" />
                    <span className="font-medium">Crear BL House</span>
                  </Link>

                </div>
              )}
            </div>
          </div>

          <div className="p-8 grid grid-cols-2 gap-x-12 gap-y-6 text-gray-700">
            <div><p className={labelStyle}>Fecha Atraque</p><p className={valueStyle}>{blMaster?.fechaAtraque || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Fecha Fin Operaciones</p><p className={valueStyle}>{blMaster?.fechaFinOperaciones || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Puerto Embarque</p><p className={valueStyle}>{blMaster?.puerto?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Puerto Descarga</p><p className={valueStyle}>{blMaster?.viaje?.puertoDescarga || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Embarcador</p><p className={valueStyle}>{blMaster?.embarcador?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Naviera</p><p className={valueStyle}>{blMaster?.viaje?.naviera?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Consignatario</p><p className={valueStyle}>{blMaster?.consignatario?.nombre || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Referencia</p><p className={valueStyle}>{blMaster?.referencia || '[Vacío]'}</p></div>
            <div><p className={labelStyle}>Status</p><p className={valueStyle}>{blMaster?.status}</p></div>
            <div><p className={labelStyle}>Creador</p><p className={valueStyle}>{blMaster?.creador?.nombre || 'Abraham Santana'}</p></div>
          </div>
        </div>

        {/* LADO DERECHO: EQUIPOS Y BLS HOUSE */}
        <div className="flex-1 flex flex-col gap-6 self-start">
          
          {/* LÓGICA DINÁMICA: Solo mostramos la card si existen equipos reales en el BL */}
          {blMaster.equipos && blMaster.equipos.length > 0 && (
            <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden animate-in slide-in-from-right-2 duration-500 text-gray-700">
              <div className="bg-[#1d63b8] py-2.5 px-6 flex items-center gap-2 text-white font-bold text-sm tracking-wide">
                <Home size={18} />
                <h2>EQUIPOS</h2>
              </div>
              <div className="p-4">
                <p className="text-gray-500 text-[9px] text-center mb-4 font-bold uppercase tracking-tight">
                  <span className="text-red-500">* Los equipos sombreados en rojo deben asignarse a un BL House</span>
                </p>
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-gray-400 text-[9px] font-black uppercase tracking-wider border-b border-gray-50">
                      <th className="pb-3 px-2">Codigo de equipo</th>
                      <th className="pb-3 px-2">Tipo equipo</th>
                      <th className="pb-3 px-2">Status</th>
                      <th className="pb-3 px-2 text-center">Anular</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {blMaster.equipos.map((eq: any) => (
                      // --- LÓGICA DE SOMBREADO ROJO: Si blHouseId es nulo, aplicamos fondo rojo suave ---
                      <tr key={eq.id} className={`text-xs transition-colors ${!eq.blHouseId ? 'bg-red-50 hover:bg-red-100/50' : 'hover:bg-blue-50/30'}`}>
                        <td className={`py-3 px-2 font-mono font-bold ${!eq.blHouseId ? 'text-red-700' : 'text-blue-600'}`}>
                          {eq.codigoEquipo}
                        </td>
                        <td className={`py-3 px-2 ${!eq.blHouseId ? 'text-red-900/60' : 'text-gray-600'}`}>
                          {eq.tipoEquipo?.siglas}
                        </td>
                        <td className="py-3 px-2">
                           <span className={`${!eq.blHouseId ? 'bg-red-200 text-red-800' : 'bg-green-100 text-green-700'} px-2 py-0.5 rounded text-[9px] font-bold uppercase`}>
                              {eq.status}
                           </span>
                        </td>
                        <td className="py-3 px-2 text-center">
                           {/* BOTÓN X: Ahora abre el modal ConfirmacionSiNo */}
                           <button 
                             onClick={() => openDeleteModal(eq)}
                             className="text-red-300 hover:text-red-600 transition-colors"
                           >
                             <X size={14} strokeWidth={2.5} />
                           </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- SECCIÓN: CARD DE BLS HOUSE --- */}
          <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700">
            <div className="bg-[#1d63b8] py-2.5 px-6 flex items-center gap-2 text-white font-bold text-sm tracking-wide uppercase">
              <FileText size={18} />
              <h2>BLs House</h2>
            </div>
            
            <div className="p-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 text-[9px] font-black uppercase tracking-wider border-b border-gray-50">
                    <th className="pb-3 px-2 text-center">Cod BL</th>
                    <th className="pb-3 px-2 text-center">Naviera</th>
                    <th className="pb-3 px-2 text-center">Embarcador</th>
                    <th className="pb-3 px-2 text-center">Consignatario</th>
                  </tr>
                </thead>
                <tbody>
                  {blMaster.blHouses && blMaster.blHouses.length > 0 ? (
                    blMaster.blHouses.map((house: any) => (
                      <tr key={house.id} className="text-[10px] text-gray-600 border-b border-gray-50 hover:bg-gray-50 transition-colors group">
                        {/* COD BL: Ahora es un link dinámico al detalle del House */}
                        <td className="py-3 px-2 text-center font-bold">
                          <Link 
                            href={`/dashboard/bl-house/detalle/${house.id}`}
                            className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                          >
                            {house.codigoBl}
                          </Link>
                        </td>
                        
                        {/* NAVIERA: Heredada del Viaje asociado al Master */}
                        <td className="py-3 px-2 text-center uppercase font-medium">
                          {blMaster.viaje?.naviera?.nombre || 'N/A'}
                        </td>
                        
                        {/* EMBARCADOR: Datos propios del BL House */}
                        <td className="py-3 px-2 text-center uppercase font-medium">
                          {house.embarcador?.nombre || 'N/A'}
                        </td>
                        
                        {/* CONSIGNATARIO: Datos propios del BL House */}
                        <td className="py-3 px-2 text-center uppercase font-medium">
                          {house.consignatario?.nombre || 'N/A'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-20 text-center">
                        <div className="flex flex-col items-center gap-2 opacity-20">
                          <FileText size={32} />
                          <p className="text-[10px] font-bold uppercase tracking-widest italic">Sin registros asociados</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DE CREACIÓN */}
      <CrearEquipo 
        isOpen={isModalEquipoOpen} 
        onClose={() => setIsModalEquipoOpen(false)}
        blMasterId={blMaster.id}
        tipoEquipos={tipoEquipos}
      />

      {/* --- NUEVO MODAL DE CONFIRMACIÓN (SI/NO) --- */}
      <ConfirmacionSiNo
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleAnularEquipo}
        title="Anular Equipo"
        message={`¿Estás seguro de que deseas anular el equipo ${equipoToDelete?.codigoEquipo}? Esta acción lo eliminará permanentemente del sistema.`}
      />
    </div>
  )
}