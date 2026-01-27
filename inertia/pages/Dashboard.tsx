import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { 
  Home, Search, Users, FileText, 
  Package, CreditCard, DollarSign, Unlock, ChevronDown, Menu
} from 'lucide-react'

export default function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const menuItems = [
    { name: 'Home', icon: <Home size={20} /> },
    { name: 'Explorer', icon: <Search size={20} /> },
    { name: 'Entidad', icon: <Users size={20} /> },
    { name: 'BL', icon: <FileText size={20} /> },
    { name: 'Equipos', icon: <Package size={20} /> },
    { name: 'Facturacion', icon: <CreditCard size={20} /> },
    { name: 'Cobranza', icon: <DollarSign size={20} /> },
    { name: 'Liberaciones', icon: <Unlock size={20} /> },
  ]

  return (
    <div className="h-screen flex flex-col font-sans">
      <Head title="EIR PLUS - Panel" />

      {/* --- HEADER SUPERIOR (DE EXTREMO A EXTREMO) --- */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-20 w-full flex-shrink-0">
        <div className="flex items-center">
          {/* Botón de hamburguesa */}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors mr-4"
          >
            <Menu size={24} />
          </button>
          
          {/* Logo sobre fondo blanco (se integrará perfecto si es .jpg con fondo blanco) */}
          <img src="/logo.jpg" alt="EIR PLUS" className="h-10 w-auto" />
        </div>
        
        {/* Perfil de Usuario (Lado derecho) */}
        <div className="flex items-center space-x-3 bg-gray-50 px-4 py-1.5 rounded-full border border-gray-200 cursor-pointer hover:bg-gray-100 transition">
          <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center">
            <Users size={14} className="text-indigo-600" />
          </div>
          <span className="text-xs font-semibold text-gray-700 uppercase">Abraham Santana</span>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
      </header>

      {/* --- CUERPO INFERIOR (SIDEBAR + CONTENIDO) --- */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Sidebar Lateral */}
        <aside 
          className={`bg-[#132c3c] text-white flex flex-col shadow-lg transition-all duration-300 ease-in-out flex-shrink-0 ${
            isSidebarOpen ? 'w-64' : 'w-20'
          }`}
        >
          <nav className="flex-1 py-6 overflow-y-auto overflow-x-hidden">
            {menuItems.map((item) => (
              <button 
                key={item.name}
                className={`w-full flex items-center py-3 text-sm font-medium text-gray-300 hover:bg-[#1a3a4f] hover:text-white transition-all group border-l-4 border-transparent hover:border-red-500 whitespace-nowrap ${
                  isSidebarOpen ? 'px-6 justify-start' : 'px-2 justify-center'
                }`}
              >
                <span className={`${isSidebarOpen ? 'mr-3' : ''} text-gray-400 group-hover:text-white`}>
                  {item.icon}
                </span>
                
                <span className={`transition-opacity duration-300 ${
                    isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'
                }`}>
                    {item.name}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Área de trabajo principal */}
        <main className="flex-1 overflow-y-auto p-8 bg-[#dce7e9]">
          <div className="bg-white/60 border-2 border-dashed border-gray-300 rounded-xl h-full flex items-center justify-center">
             <p className="text-gray-500 font-medium italic text-center px-4">
               Bienvenido al dashboard
             </p>
          </div>
        </main>
      </div>
    </div>
  )
}