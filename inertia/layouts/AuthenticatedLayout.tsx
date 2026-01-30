import { useState, ReactNode } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { 
  Home, Search, Users, FileText, 
  Package, CreditCard, DollarSign, Unlock, ChevronDown, Menu, ChevronRight
} from 'lucide-react'

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)
  const { url } = usePage()

  const menuItems = [
    { name: 'Home', href: '/dashboard', icon: <Home size={20} /> },
    { name: 'Explorer', href: '#', icon: <Search size={20} /> },
    { name: 'Entidad', href: '#', icon: <Users size={20} /> },
    { 
      name: 'BL', 
      icon: <FileText size={20} />,
      subItems: [
        { name: 'Viaje', href: '/dashboard/viaje', icon: <Search size={16} /> },
        { name: 'BL', href: '#', icon: <Search size={16} /> },
        { name: 'Buque', href: '#', icon: <Search size={16} /> },
      ]
    },
    { name: 'Equipos', href: '#', icon: <Package size={20} /> },
    { name: 'Facturacion', href: '#', icon: <CreditCard size={20} /> },
    { name: 'Cobranza', href: '#', icon: <DollarSign size={20} /> },
    { name: 'Liberaciones', href: '#', icon: <Unlock size={20} /> },
  ]

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden">
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-20 w-full flex-shrink-0">
        <div className="flex items-center">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md text-gray-500 hover:bg-gray-100 mr-4">
            <Menu size={24} />
          </button>
          <img src="/logo.jpg" alt="EIR PLUS" className="h-10 w-auto" />
        </div>
        <div className="flex items-center space-x-3 bg-gray-50 px-4 py-1.5 rounded-full border border-gray-200">
          <div className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center border border-indigo-200">
            <Users size={14} className="text-indigo-600" />
          </div>
          <span className="text-xs font-semibold text-gray-700 uppercase">Abraham Santana</span>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className={`bg-[#132c3c] text-white flex flex-col shadow-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
          <nav className="flex-1 py-6 overflow-y-auto overflow-x-hidden">
            {menuItems.map((item) => {
              const hasSubItems = !!item.subItems
              const isExpanded = expandedMenu === item.name
              const isChildActive = item.subItems?.some(sub => url.startsWith(sub.href) && sub.href !== '#')

              return (
                <div key={item.name} className="flex flex-col">
                  {hasSubItems ? (
                    <button 
                      onClick={() => setExpandedMenu(isExpanded ? null : item.name)}
                      className={`w-full flex items-center py-3 text-sm font-medium transition-all border-l-4 ${isChildActive ? 'border-red-500 bg-[#1a3a4f]' : 'border-transparent'} ${isSidebarOpen ? 'px-6' : 'px-2 justify-center'}`}
                    >
                      <span className={`${isSidebarOpen ? 'mr-3' : ''} ${isChildActive ? 'text-white' : 'text-gray-400'}`}>{item.icon}</span>
                      {isSidebarOpen && <div className="flex flex-1 items-center justify-between"><span className={isChildActive ? 'text-white' : 'text-gray-300'}>{item.name}</span><ChevronRight size={14} className={isExpanded ? 'rotate-90' : ''} /></div>}
                    </button>
                  ) : (
                    <Link href={item.href} className={`w-full flex items-center py-3 text-sm font-medium border-l-4 ${url === item.href ? 'border-red-500 bg-[#1a3a4f] text-white' : 'border-transparent text-gray-300 hover:bg-[#1a3a4f]'} ${isSidebarOpen ? 'px-6' : 'px-2 justify-center'}`}>
                      <span className={`${isSidebarOpen ? 'mr-3' : ''} ${url === item.href ? 'text-white' : 'text-gray-400'}`}>{item.icon}</span>
                      {isSidebarOpen && <span>{item.name}</span>}
                    </Link>
                  )}
                  {hasSubItems && isExpanded && isSidebarOpen && (
                    <div className="bg-[#0e212d] py-2">
                      {item.subItems?.map((sub) => (
                        <Link key={sub.name} href={sub.href} className={`w-full flex items-center pl-14 py-2 text-xs font-medium transition-colors ${url.startsWith(sub.href) && sub.href !== '#' ? 'text-red-500 font-bold' : 'text-gray-400 hover:text-red-400'}`}>
                          <span className="mr-3">{sub.icon}</span>{sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        </aside>
        <main className="flex-1 overflow-y-auto p-8 bg-[#dce7e9]">{children}</main>
      </div>
    </div>
  )
}