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

const ViajesController = () => import('#controllers/viajes_controller')

// --- CAMBIADO: Ahora llama al controlador para traer los datos ---
router.get('/dashboard/viaje', [ViajesController, 'index'])

router.get('/dashboard/viaje/crear', [ViajesController, 'create'])
router.get('/dashboard/viaje/detalle/:id', [ViajesController, 'show'])
router.post('/dashboard/viajes', [ViajesController, 'store'])

router.on('/dashboard/viaje/detalle/crearblmaster').renderInertia('CrearBLMasterPage')
router.on('/dashboard/viaje/detalle/blmaster').renderInertia('DetalleBLMasterPage')
router.on('/dashboard/viaje/detalle/blmaster/crearblhouse').renderInertia('CrearBLHousePage')

const SessionController = () => import('#controllers/session_controller')
router.post('login', [SessionController, 'store'])
router.post('logout', [SessionController, 'destroy'])

const BuquesController = () => import('#controllers/buques_controller')
router.post('buques', [BuquesController, 'store'])

router.get('/dashboard/viaje/editar/:id', [ViajesController, 'edit'])
router.patch('/dashboard/viajes/:id', [ViajesController, 'update'])