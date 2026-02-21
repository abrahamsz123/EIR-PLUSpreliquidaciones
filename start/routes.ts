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
router.on('/dashboard/viaje/detalle').renderInertia('DetalleViajePage')
router.on('/dashboard/viaje/detalle/crearblmaster').renderInertia('CrearBLMasterPage')
router.on('/dashboard/viaje/detalle/blmaster').renderInertia('DetalleBLMasterPage')
router.on('/dashboard/viaje/detalle/blmaster/crearblhouse').renderInertia('CrearBLHousePage')

const SessionController = () => import('#controllers/session_controller')
router.post('login', [SessionController, 'store'])
router.post('logout', [SessionController, 'destroy'])