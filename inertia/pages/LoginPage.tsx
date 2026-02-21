import { Head, useForm } from '@inertiajs/react'

export default function LoginPage() {
  // Manejo de estado de Inertia
  const { data, setData, post, processing, errors } = useForm({
    correo: '',
    contrasena: '',
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    post('/login') // Envía el POST al controlador que acabamos de crear
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center relative">
      <Head title="Iniciar Sesión - EIR PLUS" />
      <div className="absolute top-8 left-8">
        <img src="/logo.jpg" alt="Logo EIR PLUS" className="h-12 w-auto" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-gray-100 rounded-lg sm:px-10">
          <h2 className="text-2xl font-extrabold text-center text-gray-900 mb-8">Iniciar Sesión</h2>

          <form onSubmit={submit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Correo Electrónico</label>
              <input 
                type="email" 
                value={data.correo}
                onChange={e => setData('correo', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-slate-500 focus:border-slate-500 sm:text-sm"
                required
              />
              {errors.correo && <p className="text-red-500 text-xs mt-1">{errors.correo}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input 
                type="password" 
                value={data.contrasena}
                onChange={e => setData('contrasena', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-slate-500 focus:border-slate-500 sm:text-sm"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={processing}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-800 hover:bg-slate-900 transition-colors"
            >
              {processing ? 'Verificando...' : 'Ingresar al Sistema'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}