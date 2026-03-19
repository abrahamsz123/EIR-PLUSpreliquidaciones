import { Package, Settings, ChevronLeft } from 'lucide-react'
import { Link } from '@inertiajs/react'

export default function DetalleEquipo({ equipo }: any) {
  const labelStyle = "text-gray-500 font-bold text-[10px] uppercase tracking-widest mb-1"
  const valueStyle = "text-gray-700 font-medium text-sm min-h-[1.25rem] uppercase"

  return (
    <div className="w-full max-w-4xl bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden text-gray-700 font-sans">
      
      {/* Encabezado Azul */}
      <div className="bg-[#5192ca] py-3 px-6 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Package size={20} />
          <h1 className="font-bold text-base uppercase tracking-tight">
            Equipo - {equipo.codigoEquipo}
          </h1>
        </div>
        <button className="hover:bg-white/10 p-1.5 rounded-md transition-colors">
          <Settings size={18} />
        </button>
      </div>

      <div className="p-8 space-y-8">
        {/* Fila 1: Información Técnica */}
        <div className="grid grid-cols-3 gap-8">
          <div>
            <p className={labelStyle}>Tipo Equipo</p>
            <p className={valueStyle}>{equipo.tipoEquipo?.siglas} ({equipo.tipoEquipo?.nombre})</p>
          </div>
          <div>
            <p className={labelStyle}>Ultima Facturacion</p>
            <p className={valueStyle}>{equipo.facturadoAt || '08-11-2025'}</p>
          </div>
          <div>
            <p className={labelStyle}>Dias Extra</p>
            <p className={valueStyle}>{equipo.diasExtra || '0'}</p>
          </div>
        </div>

        {/* Fila 2: Logística y Status */}
        <div className="grid grid-cols-3 gap-8">
          <div>
            <p className={labelStyle}>Status</p>
            <p className="text-blue-600 font-bold text-sm uppercase">{equipo.status}</p>
          </div>
          <div>
            <p className={labelStyle}>BL Master</p>
            <Link 
              href={`/dashboard/bl-master/detalle/${equipo.blMasterId}`}
              className="text-blue-600 font-bold text-sm hover:underline"
            >
              {equipo.master?.codigoBl}
            </Link>
          </div>
          <div>
            <p className={labelStyle}>BL House</p>
            {equipo.blHouseId ? (
              <Link 
                href={`/dashboard/bl-house/detalle/${equipo.blHouseId}`}
                className="text-blue-600 font-bold text-sm hover:underline"
              >
                {equipo.house?.codigoBl}
              </Link>
            ) : (
              <p className="text-gray-400 italic text-sm">[NO ASIGNADO]</p>
            )}
          </div>
        </div>

        {/* Fila 3: Registro */}
        <div>
          <p className={labelStyle}>Creador</p>
          <p className={valueStyle}>{equipo.creador?.nombre}</p>
        </div>

        {/* Botón de Retorno */}
        <div className="pt-6 flex justify-center border-t border-gray-50">
          <Link 
            href="/dashboard/equipos"
            className="bg-gray-100 text-gray-500 px-6 py-2 rounded-md font-bold text-xs flex items-center gap-2 hover:bg-gray-200 transition-colors uppercase"
          >
            <ChevronLeft size={14} /> Volver a la búsqueda
          </Link>
        </div>
      </div>
    </div>
  )
}