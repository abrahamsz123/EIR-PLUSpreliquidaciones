import Naviera from '#models/naviera'
import Buque from '#models/buque'
import Viaje from '#models/viaje'
import Puerto from '#models/puerto'
import Entidad from '#models/entidad'
import BlMaster from '#models/bl_master' 
import type { HttpContext } from '@adonisjs/core/http'
import TipoEquipo from '#models/tipo_equipo' 
import BlHouse from '#models/bl_house'
import Contrato from '#models/contrato'
import Equipo from '#models/equipo'

export default class ViajesController {

  public async index({ inertia }: HttpContext) {
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    const buques = await Buque.query().orderBy('nombre', 'asc')
    const viajes = await Viaje.query().orderBy('created_at', 'desc')
    return inertia.render('ViajesPage', { navieras, buques, viajes })
  }

  public async create({ inertia }: HttpContext) {
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    const buques = await Buque.all() 
    const puertos = [
      { etiqueta: 'PUERTO CABELLO - VEPBL', valor: 'VEPBL' },
      { etiqueta: 'LA GUAIRA - VELGU', valor: 'VELGU' },
    ]
    return inertia.render('CrearViajePage', { navieras, puertos, buques })
  }

  public async store({ request, response, auth, session }: HttpContext) {
    const data = request.only(['puertoDescarga', 'codigoViaje', 'fechaAtraque', 'navieraId', 'buqueId'])
    const codigoFormateado = `V/${data.codigoViaje}`
    const viajeExistente = await Viaje.findBy('codigo_viaje', codigoFormateado)

    if (viajeExistente) {
      session.flash('errors', { codigoViaje: 'Este código de viaje ya se encuentra registrado.' })
      return response.redirect().back()
    }

    const naviera = await Naviera.findOrFail(data.navieraId)
    const buque = await Buque.findOrFail(data.buqueId)
    const puertoNombre = data.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO' : 'LA GUAIRA'
    const referenciaCompleta = `${data.puertoDescarga} ${codigoFormateado} ${puertoNombre}/${naviera.nombre}/${buque.nombre}`

    const viaje = await Viaje.create({
      codigo: codigoFormateado,
      puertoDescarga: data.puertoDescarga,
      fechaAtraque: data.fechaAtraque,
      navieraId: data.navieraId,
      buqueId: data.buqueId,
      usuarioId: auth.user!.id,
      status: 'Creado',
      referencia: referenciaCompleta
    })
    return response.redirect().toPath(`/dashboard/viaje/detalle/${viaje.id}`)
  }

  public async show({ params, inertia }: HttpContext) {
    // 1. Cargamos el viaje y precargamos los equipos dentro de cada BL Master
    const viaje = await Viaje.query()
      .where('id', params.id)
      .preload('naviera')
      .preload('buque')
      .preload('creador')
      .preload('blMasters', (q) => {
        // PRECARGAMOS los equipos para contarlos
        q.preload('embarcador').preload('consignatario').preload('equipos')
      })
      .firstOrFail()

    // 2. Calculamos el total de equipos sumando la longitud del arreglo 'equipos' de cada BL
    const totalEquipos = viaje.blMasters.reduce((acc, bl) => acc + (bl.equipos?.length || 0), 0)

    return inertia.render('DetalleViajePage', { 
      viaje: viaje.toJSON(),
      // Pasamos el total calculado
      contadorEquipos: totalEquipos 
    })
  }

  public async edit({ params, inertia }: HttpContext) {
    const viaje = await Viaje.findOrFail(params.id)
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    const buques = await Buque.all()
    const puertos = [{ etiqueta: 'PUERTO CABELLO - VEPBL', valor: 'VEPBL' }, { etiqueta: 'LA GUAIRA - VELGU', valor: 'VELGU' }]
    
    return inertia.render('EditarViajePage', { 
      viaje: viaje.toJSON(), 
      navieras, 
      buques: buques.map(b => b.toJSON()), 
      puertos 
    })
  }

  public async update({ params, request, response, session }: HttpContext) {
    const viaje = await Viaje.findOrFail(params.id)
    const data = request.only(['puertoDescarga', 'codigoViaje', 'fechaAtraque', 'navieraId', 'buqueId'])
    const codigoFormateado = data.codigoViaje.startsWith('V/') ? data.codigoViaje : `V/${data.codigoViaje}`

    const duplicado = await Viaje.query()
      .where('codigo_viaje', codigoFormateado)
      .whereNot('id', viaje.id)
      .first()

    if (duplicado) {
      session.flash('errors', { codigoViaje: 'Este código ya pertenece a otro viaje.' })
      return response.redirect().back()
    }

    const naviera = await Naviera.findOrFail(data.navieraId)
    const buque = await Buque.findOrFail(data.buqueId)
    const puertoNombre = data.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO' : 'LA GUAIRA'
    const referenciaCompleta = `${data.puertoDescarga} ${codigoFormateado} ${puertoNombre}/${naviera.nombre}/${buque.nombre}`

    viaje.merge({ 
      codigo: codigoFormateado, 
      puertoDescarga: data.puertoDescarga, 
      fechaAtraque: data.fechaAtraque, 
      navieraId: data.navieraId, 
      buqueId: data.buqueId, 
      referencia: referenciaCompleta 
    })
    
    await viaje.save()
    return response.redirect().toPath(`/dashboard/viaje/detalle/${viaje.id}`)
  }

  public async createBLMaster({ params, inertia }: HttpContext) {
    const viaje = await Viaje.findOrFail(params.id)
    const puertos = await Puerto.query().orderBy('nombre', 'asc')
    const entidades = await Entidad.query().orderBy('nombre', 'asc')

    return inertia.render('CrearBLMasterPage', { 
      viaje: viaje.toJSON(),
      puertos: puertos.map(p => p.toJSON()),
      entidades: entidades.map(e => e.toJSON()) 
    })
  }

  public async storeBLMaster({ request, response, auth, session }: HttpContext) {
    const data = request.all()
    const codigoLimpio = data.codigoBl.trim().toUpperCase()

    const existe = await BlMaster.findBy('codigo_bl', codigoLimpio)
    if (existe) {
      session.flash('errors', { codigoBl: 'Este código de BL ya existe.' })
      return response.redirect().back()
    }

    const bl = await BlMaster.create({
      viajeId: data.viajeId,
      usuarioId: auth.user!.id,
      embarcadorId: data.embarcadorId,
      consignatarioId: data.consignatarioId,
      codigoBl: codigoLimpio,
      puertoEmbarqueId: data.puertoEmbarqueId,
      fechaAtraque: data.fechaAtraque,
      fechaFinOperaciones: data.fechaFinOperaciones,
      referencia: data.referenciaViaje,
      status: 'Creado'
    })

    return response.redirect().toPath(`/dashboard/bl-master/detalle/${bl.id}`)
  }

  public async showBLMaster({ params, inertia }: HttpContext) {
    const bl = await BlMaster.query()
      .where('id', params.id)
      .preload('viaje', (v) => v.preload('naviera'))
      .preload('creador')
      .preload('embarcador')
      .preload('consignatario')
      .preload('puerto')
      .preload('equipos', (q) => q.preload('tipoEquipo'))
      // --- CARGAMOS LOS HOUSES PARA LA TABLA ---
      .preload('blHouses', (h) => h.preload('embarcador').preload('consignatario'))
      .firstOrFail()

    const tipoEquipos = await TipoEquipo.all()

    return inertia.render('DetalleBLMasterPage', { 
      blMaster: bl.toJSON(),
      tipoEquipos: tipoEquipos.map(t => t.toJSON())
    })
  }

  public async createBLHouse({ params, inertia }: HttpContext) {
    const blMaster = await BlMaster.query()
      .where('id', params.id)
      .preload('puerto')
      .firstOrFail()

    const entidades = await Entidad.query().orderBy('nombre', 'asc')

    return inertia.render('CrearBLHousePage', { 
      blMaster: blMaster.toJSON(),
      entidades: entidades.map(e => e.toJSON())
    })
  }

public async storeBLHouse({ request, response, auth, session }: HttpContext) {
  const data = request.all()
  const codigoLimpio = data.codigoBl.trim().toUpperCase()

  const existe = await BlHouse.query()
    .where('bl_master_id', data.blMasterId)
    .where('codigo_bl', codigoLimpio)
    .first()

  if (existe) {
    session.flash('errors', { codigoBl: 'Este código de BL House ya existe para este Master.' })
    return response.redirect().back()
  }

  const house = await BlHouse.create({
    blMasterId: data.blMasterId,
    usuarioId: auth.user!.id,
    embarcadorId: data.embarcadorId,
    consignatarioId: data.consignatarioId,
    consolidadorId: data.consolidadorId, // <--- ESTA ES LA LÍNEA NUEVA
    codigoBl: codigoLimpio,
    puertoEmbarqueId: data.puertoEmbarqueId, 
    fechaAtraque: data.fechaAtraque,
    fechaFinOperaciones: data.fechaFinOperaciones,
    referencia: data.referencia,
    status: 'Creado',
    condicionPago: 'PREPAID'
  })

  return response.redirect().toPath(`/dashboard/bl-house/detalle/${house.id}`)
}

  public async editBLMaster({ params, inertia }: HttpContext) {
  // 1. Buscamos el BL Master con sus relaciones actuales
  const bl = await BlMaster.query()
    .where('id', params.id)
    .preload('viaje')
    .preload('puerto')
    .firstOrFail()

  // 2. Traemos puertos y entidades para los selectores (igual que en Crear)
  const puertos = await Puerto.query().orderBy('nombre', 'asc')
  const entidades = await Entidad.query().orderBy('nombre', 'asc')

  return inertia.render('EditarBLMasterPage', { 
    blMaster: bl.toJSON(),
    viaje: bl.viaje.toJSON(),
    puertos: puertos.map(p => p.toJSON()),
    entidades: entidades.map(e => e.toJSON())
  })
}

public async updateBLMaster({ params, request, response, session }: HttpContext) {
  const bl = await BlMaster.findOrFail(params.id)
  const data = request.all()
  const codigoLimpio = data.codigoBl.trim().toUpperCase()

  // Validación de duplicado (evitar que choque con otros BLs pero ignorar el actual)
  const duplicado = await BlMaster.query()
    .where('codigo_bl', codigoLimpio)
    .whereNot('id', bl.id)
    .first()

  if (duplicado) {
    session.flash('errors', { codigoBl: 'Este código de BL ya pertenece a otro registro.' })
    return response.redirect().back()
  }

  // Actualizamos los campos
  bl.merge({
    codigoBl: codigoLimpio,
    embarcadorId: data.embarcadorId,
    puertoEmbarqueId: data.puertoEmbarqueId,
    consignatarioId: data.consignatarioId,
    fechaFinOperaciones: data.fechaFinOperaciones,
    referencia: data.referenciaViaje
  })

  await bl.save()

  // Redirigimos al detalle del BL Master actualizado
  return response.redirect().toPath(`/dashboard/bl-master/detalle/${bl.id}`)
  }

  public async showBLHouse({ params, inertia }: HttpContext) {
  const house = await BlHouse.query()
    .where('id', params.id)
    .preload('creador')
    .preload('puerto')
    .preload('embarcador') 
    .preload('consignatario')
    .preload('consolidador')
    // --- ACTUALIZACIÓN PROFUNDA DE RELACIONES DEL CONTRATO ---
    .preload('contrato', (c) => {
      // 1. Grupo y Detalles de Gastos a Nivel de BL (Ya lo hacíamos)
      c.preload('grupoGasto', (g) => g.preload('detalles')) 
      
      // 2. NUEVO: Condiciones y Gastos por Tipo de Equipo
      c.preload('condicionesEquipo', (ce) => {
        ce.preload('tipoEquipo')
        ce.preload('grupoGasto', (g) => g.preload('detalles'))
      })
    }) 
    .preload('master', (m) => {
      m.preload('viaje', (v) => v.preload('naviera'))
      m.preload('equipos', (q) => q.whereNull('bl_house_id'))
    })
    .preload('equipos')
    .firstOrFail()

  const contratosCompatibles = await Contrato.query()
    .where('naviera_id', house.master.viaje.navieraId)
    .where('consolidador_id', house.consolidadorId)
    .orderBy('nombre_contrato', 'asc')

  return inertia.render('DetalleBLHousePage', { 
    blHouse: house.toJSON(),
    equiposDisponibles: house.master.equipos.map(e => e.toJSON()),
    equiposAsignados: house.equipos.map(e => e.toJSON()),
    contratosCompatibles: contratosCompatibles.map(c => c.toJSON())
  })
}

  public async asignarContrato({ request, response, session }: HttpContext) {
    const data = request.only(['houseId', 'contratoId'])
    
    // 1. Buscamos el BL House y le asignamos el contrato
    const house = await BlHouse.findOrFail(data.houseId)
    house.contratoId = data.contratoId
    await house.save()

    // --- LÓGICA DE LIMPIEZA AUTOMÁTICA DE EQUIPOS ---

    // 2. Buscamos el contrato recién asignado con sus tipos de equipo permitidos
    const contrato = await Contrato.query()
      .where('id', data.contratoId)
      .preload('condicionesEquipo')
      .firstOrFail()

    // 3. Obtenemos los IDs de los tipos de equipo que el contrato SÍ admite
    const tiposPermitidosIds = contrato.condicionesEquipo.map((c) => c.tipoEquipoId)

    // 4. Buscamos si hay equipos asignados al House que NO pertenezcan a esos tipos
    const equiposIncompatibles = await Equipo.query()
      .where('bl_house_id', house.id)
      .whereNotIn('tipo_equipo_id', tiposPermitidosIds)

    // 5. Si hay incompatibles, los desvinculamos del House (bl_house_id = null)
    if (equiposIncompatibles.length > 0) {
      const cantidad = equiposIncompatibles.length
      await Equipo.query()
        .where('bl_house_id', house.id)
        .whereNotIn('tipo_equipo_id', tiposPermitidosIds)
        .update({ blHouseId: null })

      session.flash('success', `Contrato vinculado. Se removieron ${cantidad} equipos no admitidos por el contrato.`)
    } else {
      session.flash('success', 'Contrato vinculado correctamente.')
    }

    return response.redirect().back()
    }

  public async editBLHouse({ params, inertia }: HttpContext) {
  // 1. Buscamos el BL House con sus relaciones para rellenar el formulario
  const house = await BlHouse.query()
    .where('id', params.id)
    .preload('puerto')
    .firstOrFail()

  // 2. Traemos las entidades para los selectores (igual que en Crear)
  const entidades = await Entidad.query().orderBy('nombre', 'asc')

  return inertia.render('EditarBLHousePage', { 
    blHouse: house.toJSON(),
    entidades: entidades.map(e => e.toJSON())
  })
}

public async updateBLHouse({ params, request, response, session }: HttpContext) {
  const house = await BlHouse.findOrFail(params.id)
  const data = request.all()
  const codigoLimpio = data.codigoBl.trim().toUpperCase()

  // Validación: Que el código no exista en OTRO registro del mismo Master
  const duplicado = await BlHouse.query()
    .where('bl_master_id', house.blMasterId)
    .where('codigo_bl', codigoLimpio)
    .whereNot('id', house.id)
    .first()

  if (duplicado) {
    session.flash('errors', { codigoBl: 'Este código de BL House ya lo tiene otro registro en este Master.' })
    return response.redirect().back()
  }

  // Actualizamos incluyendo el consolidadorId
  house.merge({
    codigoBl: codigoLimpio,
    embarcadorId: data.embarcadorId,
    consignatarioId: data.consignatarioId,
    consolidadorId: data.consolidadorId, // <--- LÍNEA AGREGADA
    referencia: data.referencia
  })

  await house.save()

  // Redirigimos de vuelta al detalle del House para ver los cambios
  return response.redirect().toPath(`/dashboard/bl-house/detalle/${house.id}`)
  }
}