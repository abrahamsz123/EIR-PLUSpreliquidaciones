import { useState } from 'react'
import { Search, ArrowRight, ChevronDown } from 'lucide-react'
import { router } from '@inertiajs/react'

export default function BuscarEquipo({ equipos }: any) {
  const [filtro, setFiltro] = useState('Codigo')
  const [busqueda, setBusqueda] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  // --- NUEVA LÓGICA DE FILTRADO ESTRICTO ---
  // 1. Sugerencias: Solo si ha escrito 4 o más caracteres
  // 2. Usamos 'startsWith' para que sea el orden exacto del prefijo
  const sugerencias = busqueda.length >= 4 
    ? equipos.filter((eq: any) => eq.codigoEquipo.startsWith(busqueda))
    : []

  // Tabla: Solo muestra si el código coincide al 100%
  const equiposEncontrados = equipos.filter((eq: any) => eq.codigoEquipo === busqueda)

  // --- ESTILOS UNIFICADOS (Gris 600, 11px, Medium, Centrado) ---
  const tableTextStyle = "py-4 px-4 text-[11px] text-gray-600 font-medium uppercase text-center border-b border-gray-50"
  const headerTableCell = "pb-3 px-4 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-gray-100 text-center"

  return (
    <div className="w-full max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        
        {/* Encabezado Azul EIR PLUS */}
        <div className="bg-[#1d63b8] py-3 px-6 flex items-center justify-center gap-2 text-white">
          <Search size={20} strokeWidth={2.5} />
          <h2 className="font-bold text-base uppercase tracking-widest">Busqueda de Equipos</h2>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-10 px-4">
            
            {/* Filtro de Criterio */}
            <div className="relative border-b-2 border-gray-200">
              <select 
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="w-full py-2 px-1 text-sm font-bold text-gray-600 outline-none appearance-none bg-transparent cursor-pointer uppercase"
              >
                <option value="Codigo">Codigo</option>
                <option value="Status">Status</option>
              </select>
              <div className="absolute right-2 top-2.5 pointer-events-none text-gray-400">
                <ChevronDown size={18} />
              </div>
            </div>

            {/* Input con Prefijo de 4 Caracteres */}
            <div className="relative border-b-2 border-gray-200">
              <input 
                type="text" 
                placeholder="ESCRIBA EL PREFIJO (MIN. 4 LETRAS)..."
                value={busqueda}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                onChange={(e) => setBusqueda(e.target.value.toUpperCase())}
                className="w-full py-2 px-1 text-sm font-bold text-blue-600 outline-none bg-transparent placeholder:text-gray-300 placeholder:font-normal"
              />
              <div className="absolute right-2 top-2.5 pointer-events-none text-gray-400">
                <ChevronDown size={18} />
              </div>

              {/* Lista de Sugerencias (Solo activa con el prefijo correcto) */}
              {showDropdown && sugerencias.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-100 shadow-xl rounded-lg z-[100] max-h-60 overflow-y-auto custom-scrollbar py-2 animate-in fade-in zoom-in-95 duration-100">
                  {sugerencias.map((eq: any) => (
                    <button
                      key={eq.id}
                      onClick={() => { setBusqueda(eq.codigoEquipo); setShowDropdown(false); }}
                      className="w-full text-left px-6 py-2.5 text-xs font-bold text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors uppercase"
                    >
                      {eq.codigoEquipo}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tabla de Respuesta Dinámica */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className={headerTableCell}>Identificador</th>
                  <th className={headerTableCell}>Codigo</th>
                  <th className={headerTableCell}>BL Master</th>
                  <th className={headerTableCell}>BL House</th>
                  <th className={headerTableCell}>Fecha Facturacion</th>
                  <th className={headerTableCell}>Status</th>
                  <th className={headerTableCell}>Creador</th>
                </tr>
              </thead>
              <tbody>
                {equiposEncontrados.length > 0 ? (
                  equiposEncontrados.map((eq: any) => (
                    <tr key={eq.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className={tableTextStyle}>{eq.id}</td>
                      <td className={`${tableTextStyle} font-bold text-blue-600`}>{eq.codigoEquipo}</td>
                      <td className={tableTextStyle}>{eq.master?.codigoBl || 'N/A'}</td>
                      <td className={tableTextStyle}>{eq.house?.codigoBl || '[VACÍO]'}</td>
                      <td className={tableTextStyle}>{eq.facturadoAt || '---'}</td>
                      <td className={tableTextStyle}>
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[9px] font-bold">
                          {eq.status}
                        </span>
                      </td>
                      <td className={tableTextStyle}>
                        {eq.creador?.nombre || 'SISTEMA'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-gray-300 italic uppercase text-[10px] tracking-widest font-bold">
                      {busqueda.length < 4 
                        ? 'Ingrese al menos 4 caracteres para buscar...' 
                        : 'No se encontraron coincidencias exactas'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Botón de Salto al Master */}
      <div className="mt-8 flex justify-center">
        <button 
          disabled={equiposEncontrados.length !== 1}
          onClick={() => router.get(`/dashboard/equipos/detalle/${equiposEncontrados[0].id}`)} // CAMBIO: Ahora va al Detalle del Equipo
          className="bg-[#1d63b8] text-white px-16 py-3 rounded-xl font-bold text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-blue-700 transition-all shadow-lg active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed border-b-4 border-blue-900"
        >
          Ir al Equipo <ArrowRight size={18} />
        </button>
      </div>
    </div>
  )
}