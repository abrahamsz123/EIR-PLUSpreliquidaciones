import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom' // <-- Herramienta para que el modal cubra toda la pantalla
import { useForm, router } from '@inertiajs/react'
import { 
  Users, UserPlus, Edit2, Trash2, Mail, Lock, 
  X, CheckCircle2, ShieldCheck, ShieldAlert 
} from 'lucide-react'

export default function Usuarios({ usuarios }: { usuarios: any[] }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  
  // Estado para asegurarnos de que el Portal se renderice de forma segura
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { data, setData, post, patch, reset, processing } = useForm({
    nombre: '',
    correo: '',
    contrasena: '',
    rol: 'EMPLEADO', 
  })

  const openCreateModal = () => {
    setEditingUser(null)
    
    // 1. Limpiamos los campos explícitamente con setData
    setData({
      nombre: '',
      correo: '',
      contrasena: '',
      rol: 'EMPLEADO', // Resetear al valor por defecto
    })
    
    // 2. Reseteamos cualquier estado interno de Inertia
    reset() 
    
    setModalOpen(true)
  }

  const openEditModal = (user: any) => {
    setEditingUser(user)
    setData({
      nombre: user.nombre,
      correo: user.correo,
      contrasena: '', 
      rol: user.rol || 'EMPLEADO',
    })
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editingUser) {
      patch(`/dashboard/usuarios/update/${editingUser.id}`, {
        onSuccess: () => setModalOpen(false)
      })
    } else {
      post('/dashboard/usuarios/store', {
        onSuccess: () => setModalOpen(false)
      })
    }
  }

  const handleDelete = (id: number, correo: string) => {
    if (correo === 'admin@eirplus.com') {
      alert("No puedes eliminar al administrador principal del sistema.")
      return
    }
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario de forma permanente?')) {
      router.delete(`/dashboard/usuarios/delete/${id}`)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      
      {/* CABECERA DE LA PÁGINA */}
      <div className="flex items-center justify-between bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-100 p-4 rounded-2xl text-indigo-600">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 uppercase tracking-[0.2em]">Gestión de Usuarios</h1>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Administración de accesos y roles del sistema</p>
          </div>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-[#1d63b8] hover:bg-blue-700 text-white px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center gap-3 transition-all active:scale-95 shadow-lg"
        >
          <UserPlus size={18} /> Nuevo Usuario
        </button>
      </div>

      {/* TABLA DE USUARIOS */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-100 overflow-hidden">
        <div className="bg-[#1d63b8] px-10 py-5 text-white flex items-center gap-3">
          <Users size={20} />
          <h2 className="text-sm font-black uppercase tracking-[0.3em]">Directorio de Usuarios</h2>
        </div>
        
        <div className="p-8">
          <table className="w-full text-left font-sans border-collapse">
            <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-black tracking-widest">
              <tr>
                <th className="px-6 py-4 rounded-tl-2xl rounded-bl-2xl">Nombre Completo</th>
                <th className="px-6 py-4">Correo Electrónico</th>
                <th className="px-6 py-4 text-center">Rol de Sistema</th>
                <th className="px-6 py-4 text-right rounded-tr-2xl rounded-br-2xl">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm font-bold text-slate-700">
              {usuarios.map((u: any) => (
                <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 uppercase text-xs">
                      {u.nombre.charAt(0)}
                    </div>
                    {u.nombre}
                  </td>
                  <td className="px-6 py-5">{u.correo}</td>
                  <td className="px-6 py-5 text-center">
                    {u.rol === 'ADMIN' 
                      ? <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider">Administrador</span>
                      : <span className="bg-slate-100 text-slate-500 px-3 py-1 rounded-full text-[10px] uppercase tracking-wider">Empleado</span>
                    }
                  </td>
                  <td className="px-6 py-5 text-right opacity-50 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditModal(u)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors mr-2">
                      <Edit2 size={16} />
                    </button>
                    {u.correo !== 'admin@eirplus.com' && (
                      <button onClick={() => handleDelete(u.id, u.correo)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DE CREACIÓN / EDICIÓN CON PORTAL PARA CUBRIR TODA LA PANTALLA */}
      {modalOpen && mounted && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          
          {/* Contenedor del Modal con Límite de Altura (max-h-[90vh]) y flex-col */}
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Cabecera del Modal (Fija) */}
            <div className="bg-[#1d63b8] p-6 sm:p-8 text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  {editingUser ? <Edit2 size={18}/> : <UserPlus size={18}/>}
                  {editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                </h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Cuerpo del Formulario (Scrollable) */}
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 overflow-y-auto">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Nombre Completo</label>
                <div className="relative">
                  <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" required value={data.nombre} onChange={e => setData('nombre', e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:border-blue-500 transition-colors" placeholder="Ej. Juan Pérez" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Correo Electrónico</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" required value={data.correo} onChange={e => setData('correo', e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:border-blue-500 transition-colors" placeholder="correo@eirplus.com" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Rol del Sistema</label>
                <div className="relative">
                  <ShieldAlert size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select 
                    value={data.rol} 
                    onChange={e => setData('rol', e.target.value)} 
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:border-blue-500 transition-colors cursor-pointer appearance-none"
                    disabled={editingUser?.correo === 'admin@eirplus.com'} 
                  >
                    <option value="EMPLEADO">Empleado </option>
                    <option value="ADMIN">Administrador </option>
                  </select>
                </div>
                {editingUser?.correo === 'admin@eirplus.com' && (
                  <p className="text-[9px] text-amber-500 mt-2 italic font-bold">El rol del Administrador Maestro no puede ser modificado.</p>
                )}
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                  Contraseña {editingUser && <span className="text-amber-500 normal-case tracking-normal">(Dejar en blanco para no cambiar)</span>}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={editingUser ? "password" : "text"} required={!editingUser} value={data.contrasena} onChange={e => setData('contrasena', e.target.value)} className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold outline-none focus:border-blue-500 transition-colors" placeholder="••••••••" />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-4 text-[10px] font-black uppercase text-slate-400 hover:text-slate-600 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={processing} className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50">
                  <CheckCircle2 size={16} /> {editingUser ? 'Guardar Cambios' : 'Registrar Usuario'}
                </button>
              </div>
            </form>

          </div>
        </div>, 
        document.body // <-- Se inyecta directamente en el body de la página
      )}

    </div>
  )
}