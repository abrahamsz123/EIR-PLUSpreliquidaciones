/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

// ==========================================================
// 1. RUTAS PÚBLICAS (No requieren sesión para acceder)
// ==========================================================
router.on('/').renderInertia('LoginPage')
router.on('/login').renderInertia('LoginPage')

const SessionController = () => import('#controllers/session_controller')
router.post('login', [SessionController, 'store'])


// ==========================================================
// 2. RUTAS PROTEGIDAS (Solo accesibles con sesión iniciada)
// ==========================================================
router.group(() => {
  
  router.post('logout', [SessionController, 'destroy'])
  router.on('/dashboard').renderInertia('InicioPage')

  // --- VIAJES, BL MASTER Y BL HOUSE ---
  const ViajesController = () => import('#controllers/viajes_controller')
  router.get('/dashboard/viaje', [ViajesController, 'index'])
  router.get('/dashboard/viaje/crear', [ViajesController, 'create'])
  router.get('/dashboard/viaje/detalle/:id', [ViajesController, 'show'])
  router.post('/dashboard/viajes', [ViajesController, 'store'])
  router.get('/dashboard/viaje/editar/:id', [ViajesController, 'edit'])
  router.patch('/dashboard/viajes/:id', [ViajesController, 'update'])
  
  router.get('/dashboard/viaje/:id/crear-bl-master', [ViajesController, 'createBLMaster'])
  router.post('/dashboard/bl-master/store', [ViajesController, 'storeBLMaster'])
  router.get('/dashboard/bl-master/detalle/:id', [ViajesController, 'showBLMaster'])
  router.get('/dashboard/bl-master/editar/:id', [ViajesController, 'editBLMaster'])
  router.patch('/dashboard/bl-master/update/:id', [ViajesController, 'updateBLMaster'])

  router.get('/dashboard/bl-master/:id/crear-bl-house', [ViajesController, 'createBLHouse'])
  router.post('/dashboard/bl-house/store', [ViajesController, 'storeBLHouse'])
  router.get('/dashboard/bl-house/detalle/:id', [ViajesController, 'showBLHouse'])
  router.get('/dashboard/bl-house/editar/:id', [ViajesController, 'editBLHouse'])
  router.patch('/dashboard/bl-house/update/:id', [ViajesController, 'updateBLHouse'])
  router.post('/dashboard/bl-house/asignar-contrato', [ViajesController, 'asignarContrato'])

  // --- BUQUES Y PUERTOS ---
  const BuquesController = () => import('#controllers/buques_controller')
  router.post('buques', [BuquesController, 'store'])

  const PuertosController = () => import('#controllers/puertos_controller')
  router.post('/dashboard/puertos', [PuertosController, 'store'])

  // --- ENTIDADES ---
  const EntidadesController = () => import('#controllers/entidades_controller')
  router.post('/dashboard/entidades', [EntidadesController, 'store'])
  router.post('/dashboard/consignatarios', [EntidadesController, 'storeConsignatario'])
  router.post('/dashboard/consolidador/store', [EntidadesController, 'storeConsolidador'])

  // --- EQUIPOS ---
  const EquiposController = () => import('#controllers/equipos_controller')
  router.get('/dashboard/equipos', [EquiposController, 'index'])
  router.get('/dashboard/equipos/detalle/:id', [EquiposController, 'show'])
  router.post('/dashboard/equipos', [EquiposController, 'store'])
  router.delete('/dashboard/equipos/:id', [EquiposController, 'destroy'])
  router.post('/dashboard/equipos/asignar', [EquiposController, 'asignarAHouse'])
  router.post('/dashboard/equipos/desasignar', [EquiposController, 'desasignarDeHouse'])

  // --- PRELIQUIDACIONES ---
  const PreliquidacionesController = () => import('#controllers/preliquidaciones_controller')
  router.group(() => {
    router.get('/crear', [PreliquidacionesController, 'crear']).as('preliquidaciones.crear')
    router.get('/buscar', [PreliquidacionesController, 'buscar'])
    router.get('/sugerir', [PreliquidacionesController, 'sugerir'])
    router.get('/configurar/:id', [PreliquidacionesController, 'configurarFormulario'])
    router.any('/procesar', [PreliquidacionesController, 'procesar'])
    router.post('/guardar', [PreliquidacionesController, 'guardar'])
    router.get('/busqueda', [PreliquidacionesController, 'busqueda'])
    router.get('/ver/:id', [PreliquidacionesController, 'ver'])
    router.patch('/actualizar-status/:id', [PreliquidacionesController, 'actualizarStatus'])
    router.get('/pdf/:id', [PreliquidacionesController, 'generarPdf']).as('preliquidaciones.pdf')
  }).prefix('/dashboard/preliqui')

  // --- USUARIOS ---
  const UsuariosController = () => import('#controllers/usuarios_controller')
  router.group(() => {
    router.get('/', [UsuariosController, 'index'])
    router.post('/store', [UsuariosController, 'store'])
    router.patch('/update/:id', [UsuariosController, 'update'])
    router.delete('/delete/:id', [UsuariosController, 'destroy'])
  }).prefix('/dashboard/usuarios').use(middleware.admin())

  // --- CONTRATOS ---
  const ContratosController = () => import('#controllers/contratos_controller')
  router.group(() => {
    router.get('/', [ContratosController, 'index'])
    router.post('/store', [ContratosController, 'store'])
    router.patch('/update/:id', [ContratosController, 'update'])
    router.post('/duplicar/:id', [ContratosController, 'duplicate'])
    router.delete('/delete/:id', [ContratosController, 'destroy'])
  }).prefix('/dashboard/contratos').use(middleware.admin())

}).use(middleware.auth())