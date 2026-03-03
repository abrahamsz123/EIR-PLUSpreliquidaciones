import { useState } from 'react'
import { Settings, FileText, PencilLine, Anchor, FileStack } from 'lucide-react'
import { Link } from '@inertiajs/react' 

export default function DetalleViaje({ viaje, contadorEquipos }: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const nombrePuerto = viaje.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO' : 'LA GUAIRA'

  return (
    <div className="flex flex-col lg:flex-row gap-5 p-2 font-sans text-gray-700">
      
      {/* SECCIÓN IZQUIERDA: DETALLES DEL VIAJE */}
      <div className="flex-[1.2] bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        
        {/* Encabezado Izquierdo */}
        <div className="bg-[#1d63b8] px-5 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-2 rounded-lg">
              <Anchor size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight leading-none uppercase">
                Viaje - {viaje.codigo}
              </h1>
              <p className="text-[10px] text-blue-100/80 mt-1 font-medium uppercase tracking-wider">
                {nombrePuerto} • Información General
              </p>
            </div>
          </div>

          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="p-1.5 rounded-md hover:bg-white/20 transition-colors"
            >
              <Settings size={18} className={`transition-transform ${isMenuOpen ? 'rotate-90' : ''}`} />
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl border border-gray-100 z-50 py-1 animate-in fade-in zoom-in-95 duration-150">
                <Link 
                  href={`/dashboard/viaje/editar/${viaje.id}`} 
                  className="w-full flex items-center px-4 py-2.5 text-xs hover:bg-gray-50 font-semibold text-gray-600 group"
                >
                  <PencilLine size={14} className="mr-2 text-gray-400 group-hover:text-[#1d63b8]" /> 
                  <span className="group-hover:text-[#1d63b8]">Editar Viaje</span>
                </Link>
                <div className="border-t border-gray-50 my-1"></div>
                <Link 
                  href={`/dashboard/viaje/${viaje.id}/crear-bl-master`} 
                  className="w-full flex items-center px-4 py-2.5 text-xs hover:bg-gray-50 font-semibold text-gray-600 group"
                >
                  <FileText size={14} className="mr-2 text-gray-400 group-hover:text-[#1d63b8]" /> 
                  <span className="group-hover:text-[#1d63b8]">Crear BL Master</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Datos del Viaje */}
        <div className="p-6 grid grid-cols-3 gap-x-4 gap-y-6 flex-1">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Puerto Descarga</p>
            <p className="text-xs font-bold text-gray-800 uppercase">{nombrePuerto}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Naviera</p>
            <p className="text-xs font-bold text-gray-800">{viaje.naviera?.nombre}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Buque</p>
            <p className="text-xs font-bold text-gray-800">{viaje.buque?.nombre}</p>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fecha Atraque</p>
            <p className="text-xs font-bold text-gray-800">{viaje.fechaAtraque}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</p>
            <p className="text-[11px] font-black text-blue-600 uppercase tracking-tight">{viaje.status}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Creador</p>
            <p className="text-xs font-bold text-gray-800 uppercase">{viaje.creador?.nombre}</p>
          </div>

          <div className="col-span-2 bg-gray-50/50 p-3 rounded border border-gray-100">
            <p className="text-[9px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Referencia del Sistema</p>
            <p className="text-[11px] font-semibold text-gray-600 leading-tight font-mono">
              {viaje.referencia}
            </p>
          </div>
          
          {/* --- RECUADRO DE EQUIPOS DINÁMICO --- */}
          <div className="flex flex-col justify-center items-center bg-blue-50/30 rounded border border-blue-100/50 p-2 transition-all hover:bg-blue-100/40">
            <p className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Equipos</p>
            {/* Pintamos el contador real */}
            <p className="text-2xl font-black text-[#1d63b8]">{contadorEquipos || 0}</p>
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA: BLS MASTER DINÁMICA */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        <div className="bg-[#1d63b8] px-5 py-4 flex items-center gap-4 text-white">
          <div className="bg-white/10 p-2 rounded-lg">
            <FileStack size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight leading-none uppercase">BLs Master</h2>
            <p className="text-[10px] text-blue-100/80 mt-1 font-medium uppercase tracking-wider">
              Registros asociados al viaje
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">
                <th className="py-3 px-4">Cod BL</th>
                <th className="py-3 px-2">Naviera</th>
                <th className="py-3 px-2">Embarcador</th>
                <th className="py-3 px-4 text-right">Consignatario</th>
              </tr>
            </thead>
            <tbody>
              {viaje.blMasters && viaje.blMasters.length > 0 ? (
                viaje.blMasters.map((bl: any) => (
                  <tr key={bl.id} className="hover:bg-blue-50/50 transition-colors border-b border-gray-50 last:border-0 group">
                    <td className="py-3 px-4">
                      <Link 
                        href={`/dashboard/bl-master/detalle/${bl.id}`}
                        className="text-[#1d63b8] font-bold text-xs hover:underline flex items-center gap-2"
                      >
                        <FileText size={12} className="text-blue-300" />
                        {bl.codigoBl}
                      </Link>
                    </td>
                    <td className="py-3 px-2 text-[11px] font-medium text-gray-500 uppercase">{viaje.naviera?.nombre}</td>
                    <td className="py-3 px-2 text-[11px] font-medium text-gray-600 uppercase">{bl.embarcador?.nombre || 'N/A'}</td>
                    <td className="py-3 px-4 text-right text-[11px] font-medium text-gray-600 uppercase">{bl.consignatario?.nombre || 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <FileText size={32} />
                      <p className="text-[10px] font-bold uppercase tracking-widest">Sin registros asociados</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}