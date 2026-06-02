import { useState, ReactNode } from 'react'
import { Link, usePage, router } from '@inertiajs/react'
import { 
  Home, Search, Users, FileText, Package, CreditCard, 
  DollarSign, Unlock, ChevronDown, Menu, ChevronRight, LogOut, Mail,
  FileSearch, FilePlus2 // Iconos corregidos para evitar errores
} from 'lucide-react'

// Definimos interfaces para que TypeScript no marque error al leer propiedades
interface SubItem {
  name: string;
  href?: string;
  icon: ReactNode;
  activePaths?: string[]; // Para rutas "hermanas" que activen este item
  childItems?: { name: string; href: string; icon: ReactNode }[];
}

interface MenuItem {
  name: string;
  href?: string;
  icon: ReactNode;
  activePaths?: string[];
  subItems?: SubItem[];
}

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)
  const [expandedSubMenu, setExpandedSubMenu] = useState<string | null>(null)
  const [isProfileOpen, setIsProfileOpen] = useState(false) 
  
  const { url, props } = usePage<any>()
  const user = props.auth?.user 

  const handleLogout = () => router.post('/logout')

  // --- LÓGICA DE ACTIVACIÓN MEJORADA ---
  const isRouteActive = (href: string | undefined, activePaths: string[] = []) => {
    if (!href || href === '#') {
      return activePaths.some(path => url.startsWith(path))
    }
    
    // Si es Home, exigimos match exacto
    if (href === '/dashboard') return url === '/dashboard'
    
    // Para el resto, revisamos el href principal y sus rutas alternativas (Master/House)
    const pathsToCheck = [href, ...activePaths]
    return pathsToCheck.some(path => url.startsWith(path))
  }

  const isSectionActive = (item: MenuItem) => {
    if (isRouteActive(item.href, item.activePaths)) return true
    return item.subItems?.some(sub => 
      isRouteActive(sub.href, sub.activePaths) || 
      sub.childItems?.some(child => isRouteActive(child.href))
    )
  }

  // --- LÓGICA DE CONTROL DE ROLES ---
  const isAdmin = user?.rol === 'ADMIN'

  // MENU 1: EXCLUSIVO PARA EL ADMINISTRADOR
  const adminMenuItems: MenuItem[] = [
    { name: 'Usuarios', href: '/dashboard/usuarios', icon: <Users size={20} /> }, // <-- CAMBIO AQUÍ
    { name: 'Contratos', href: '/dashboard/contratos', icon: <FileText size={20} /> },
  ]

  // MENU 2: PARA USUARIOS REGULARES (Tu menú original intacto)
  const userMenuItems: MenuItem[] = [
    { name: 'Home', href: '/dashboard', icon: <Home size={20} /> },
    { name: 'Explorer', href: '#', icon: <Search size={20} /> },
    { name: 'Entidad', href: '#', icon: <Users size={20} /> },
    { 
      name: 'BL', 
      icon: <FileText size={20} />,
      activePaths: ['/dashboard/bl-master', '/dashboard/bl-house'], 
      subItems: [
        { 
          name: 'Viaje', 
          href: '/dashboard/viaje', 
          icon: <Search size={16} />,
          activePaths: ['/dashboard/bl-master', '/dashboard/bl-house'] 
        },
        { name: 'BL', href: '#', icon: <Search size={16} /> },
        { name: 'Buque', href: '#', icon: <Search size={16} /> },
      ]
    },
    { 
      name: 'Equipos', 
      icon: <Package size={20} />,
      subItems: [
        { 
          name: 'Buscar', 
          href: '/dashboard/equipos', 
          icon: <Search size={16} /> 
        }
      ]
    },
    { 
      name: 'Facturacion', 
      icon: <CreditCard size={20} />,
      subItems: [
        { 
          name: 'Preliquidacion', 
          icon: <DollarSign size={16} />,
          childItems: [
            { name: 'Busqueda', href: '/dashboard/preliqui/busqueda', icon: <FileSearch size={14} /> },
            { name: 'Preliquidar', href: '/dashboard/preliqui/crear', icon: <FilePlus2 size={14} /> },
          ]
        },
      ]
    },
    { name: 'Cobranza', href: '#', icon: <DollarSign size={20} /> },
    { name: 'Liberaciones', href: '#', icon: <Unlock size={20} /> },
  ]

  // --- SELECCIÓN DINÁMICA DEL MENÚ ---
  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden bg-[#dce7e9]">
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-50 w-full flex-shrink-0">
        <div className="flex items-center">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md text-gray-500 hover:bg-gray-100 mr-4 transition-colors">
            <Menu size={24} />
          </button>
          <img src="/logo.jpg" alt="EIR PLUS" className="h-10 w-auto" />
        </div>
        <div className="relative">
          <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center space-x-3 bg-gray-50 hover:bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200 transition-all focus:outline-none">
            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center border border-indigo-200 text-indigo-600"><Users size={16} /></div>
            <span className="text-xs font-bold text-gray-700 uppercase tracking-tight">{user?.nombre}</span>
            <ChevronDown size={14} className={`transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>
          {isProfileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-20 animate-in fade-in zoom-in duration-200">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                  <p className="text-sm font-extrabold text-gray-800 truncate leading-tight">{user?.nombre}</p>
                  <div className="flex items-center mt-1.5 text-gray-500"><Mail size={12} className="mr-2 flex-shrink-0" /><p className="text-xs truncate">{user?.correo}</p></div>
                </div>
                <div className="py-1"><button onClick={handleLogout} className="w-full flex items-center px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-bold"><LogOut size={16} className="mr-3" /> Cerrar Sesión</button></div>
              </div>
            </>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className={`bg-[#132c3c] text-white flex flex-col shadow-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
          <nav className="flex-1 py-6 overflow-y-auto overflow-x-hidden text-gray-300 custom-scrollbar">
            {menuItems.map((item) => {
              const isActive = isSectionActive(item)
              return (
                <div key={item.name} className="flex flex-col">
                  {item.subItems ? (
                    <button onClick={() => setExpandedMenu(expandedMenu === item.name ? null : item.name)} className={`w-full flex items-center py-3 text-sm font-medium transition-all border-l-4 ${isActive ? 'border-red-500 bg-[#1a3a4f] text-white font-bold' : 'border-transparent hover:bg-[#1a3a4f]/50'} ${isSidebarOpen ? 'px-6' : 'px-2 justify-center'}`}>
                      <span className={`${isSidebarOpen ? 'mr-3' : ''}`}>{item.icon}</span>
                      {isSidebarOpen && <div className="flex flex-1 items-center justify-between"><span>{item.name}</span><ChevronRight size={14} className={expandedMenu === item.name ? 'rotate-90 transition-transform' : ''} /></div>}
                    </button>
                  ) : (
                    <Link href={item.href || '#'} className={`w-full flex items-center py-3 text-sm font-medium border-l-4 ${isRouteActive(item.href) ? 'border-red-500 bg-[#1a3a4f] text-white font-bold' : 'border-transparent hover:bg-[#1a3a4f]'} ${isSidebarOpen ? 'px-6' : 'px-2 justify-center'}`}>
                      <span className={`${isSidebarOpen ? 'mr-3' : ''}`}>{item.icon}</span>
                      {isSidebarOpen && <span>{item.name}</span>}
                    </Link>
                  )}
                  {item.subItems && expandedMenu === item.name && isSidebarOpen && (
                    <div className="bg-[#0e212d] py-1">
                      {item.subItems.map((sub) => {
                        const subIsActive = isRouteActive(sub.href, sub.activePaths) || sub.childItems?.some(c => isRouteActive(c.href))
                        return (
                          <div key={sub.name}>
                            {sub.childItems ? (
                              <>
                                <button onClick={() => setExpandedSubMenu(expandedSubMenu === sub.name ? null : sub.name)} className={`w-full flex items-center pl-10 pr-4 py-2 text-xs font-medium transition-colors ${subIsActive ? 'text-red-500 font-bold' : 'text-gray-400 hover:text-white'}`}>
                                  <span className="mr-3">{sub.icon}</span><span className="flex-1 text-left">{sub.name}</span>
                                  <ChevronDown size={12} className={expandedSubMenu === sub.name ? 'rotate-180 transition-transform' : ''} />
                                </button>
                                {expandedSubMenu === sub.name && (
                                  <div className="bg-[#0a1821] py-1 border-l border-gray-700 ml-12">
                                    {sub.childItems.map((child) => (
                                      <Link key={child.name} href={child.href} className={`w-full flex items-center pl-6 py-2 text-[11px] font-medium transition-colors ${isRouteActive(child.href) ? 'text-red-500 font-bold' : 'text-gray-500 hover:text-red-400'}`}>
                                        <span className="mr-3">{child.icon}</span>{child.name}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </>
                            ) : (
                              <Link href={sub.href || '#'} className={`w-full flex items-center pl-10 py-2 text-xs font-medium transition-colors ${subIsActive ? 'text-red-500 font-bold' : 'text-gray-400 hover:text-white'}`}>
                                <span className="mr-3">{sub.icon}</span>{sub.name}
                              </Link>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        </aside>
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  )
}