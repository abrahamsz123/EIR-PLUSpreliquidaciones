import Naviera from '#models/naviera'
import Buque from '#models/buque'
import Viaje from '#models/viaje'
import Puerto from '#models/puerto'
import Entidad from '#models/entidad'
import BlMaster from '#models/bl_master' 
import type { HttpContext } from '@adonisjs/core/http'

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
    // ACTUALIZACIÓN: Cargamos blMasters y sus relaciones de entidades
    const viaje = await Viaje.query()
      .where('id', params.id)
      .preload('naviera')
      .preload('buque')
      .preload('creador')
      .preload('blMasters', (q) => {
        q.preload('embarcador').preload('consignatario')
      })
      .firstOrFail()

    return inertia.render('DetalleViajePage', { viaje: viaje.toJSON() })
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
      .firstOrFail()

    return inertia.render('DetalleBLMasterPage', { 
      blMaster: bl.toJSON() 
    })
  }
}