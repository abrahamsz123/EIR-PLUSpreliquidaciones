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

router.get('/dashboard/viaje', [ViajesController, 'index'])
router.get('/dashboard/viaje/crear', [ViajesController, 'create'])
router.get('/dashboard/viaje/detalle/:id', [ViajesController, 'show'])
router.post('/dashboard/viajes', [ViajesController, 'store'])

router.get('/dashboard/viaje/:id/crear-bl-master', [ViajesController, 'createBLMaster'])

// --- NUEVAS RUTAS PARA BL MASTER ---
router.post('/dashboard/bl-master/store', [ViajesController, 'storeBLMaster'])
router.get('/dashboard/bl-master/detalle/:id', [ViajesController, 'showBLMaster'])

const SessionController = () => import('#controllers/session_controller')
router.post('login', [SessionController, 'store'])
router.post('logout', [SessionController, 'destroy'])

const BuquesController = () => import('#controllers/buques_controller')
router.post('buques', [BuquesController, 'store'])

router.get('/dashboard/viaje/editar/:id', [ViajesController, 'edit'])
router.patch('/dashboard/viajes/:id', [ViajesController, 'update'])

const PuertosController = () => import('#controllers/puertos_controller')
router.post('/dashboard/puertos', [PuertosController, 'store'])

const EntidadesController = () => import('#controllers/entidades_controller')
router.post('/dashboard/entidades', [EntidadesController, 'store'])
router.post('/dashboard/consignatarios', [EntidadesController, 'storeConsignatario'])