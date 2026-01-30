/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'

router.on('/').renderInertia('LoginPage') 

router.on('/dashboard').renderInertia('InicioPage')

router.on('/dashboard/viaje').renderInertia('ViajesPage')

router.on('/dashboard/viaje/crear').renderInertia('CrearViajePage')