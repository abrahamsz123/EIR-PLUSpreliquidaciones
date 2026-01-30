import { Head, router } from '@inertiajs/react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center relative">
      <Head title="Iniciar Sesión - EIR PLUS" />

      {/* Logo arriba a la izquierda */}
      <div className="absolute top-8 left-8">
        <img src="/logo.jpg" alt="Logo EIR PLUS" className="h-12 w-auto" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl border border-gray-100 rounded-lg sm:px-10">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-gray-900">Iniciar Sesión</h2>
            <p className="mt-2 text-sm text-gray-600">
              Acceso restringido a personal autorizado de EIR PLUS
            </p>
          </div>

          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Correo Electrónico</label>
              <input 
                type="email" 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                placeholder="ejemplo@eirplus.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input 
                type="password" 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                placeholder="••••••••"
              />
            </div>

            <div>
              <button 
                type="button"
                onClick={() => router.visit('/dashboard')}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-slate-800 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
              >
                Ingresar al Sistema
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  )
}