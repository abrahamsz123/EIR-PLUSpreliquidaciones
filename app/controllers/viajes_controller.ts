import Naviera from '#models/naviera'
import Buque from '#models/buque'
import Viaje from '#models/viaje'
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

    // 1. VALIDACIÓN ANTI-DUPLICADOS
    const viajeExistente = await Viaje.findBy('codigo_viaje', codigoFormateado)

    if (viajeExistente) {
      // Si el código existe, enviamos el error de vuelta a la sesión
      session.flash('errors', { 
        codigoViaje: 'Este código de viaje ya se encuentra registrado en el sistema.' 
      })
      return response.redirect().back()
    }

    // 2. Proceso normal si no hay duplicados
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
    const viaje = await Viaje.query()
      .where('id', params.id)
      .preload('naviera')
      .preload('buque')
      .preload('creador')
      .firstOrFail()

    return inertia.render('DetalleViajePage', { viaje: viaje.toJSON() })
  }

  public async edit({ params, inertia }: HttpContext) {
    const viaje = await Viaje.findOrFail(params.id)
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    const buques = await Buque.all()
    const puertos = [
      { etiqueta: 'PUERTO CABELLO - VEPBL', valor: 'VEPBL' },
      { etiqueta: 'LA GUAIRA - VELGU', valor: 'VELGU' },
    ]

    return inertia.render('EditarViajePage', { viaje, navieras, buques, puertos })
  }

  public async update({ params, request, response, session }: HttpContext) {
    const viaje = await Viaje.findOrFail(params.id)
    const data = request.only(['puertoDescarga', 'codigoViaje', 'fechaAtraque', 'navieraId', 'buqueId'])
    
    // El código viene sin el "V/", así que lo formateamos igual que en el store
    const codigoFormateado = data.codigoViaje.startsWith('V/') ? data.codigoViaje : `V/${data.codigoViaje}`

    // Validar duplicados (que no exista otro viaje con ese código, excepto este mismo)
    const duplicado = await Viaje.query()
      .where('codigo_viaje', codigoFormateado)
      .whereNot('id', viaje.id)
      .first()

    if (duplicado) {
      session.flash('errors', { codigoViaje: 'Este código ya pertenece a otro viaje.' })
      return response.redirect().back()
    }

    // Buscamos nombres para regenerar la referencia automática
    const naviera = await Naviera.findOrFail(data.navieraId)
    const buque = await Buque.findOrFail(data.buqueId)
    const puertoNombre = data.puertoDescarga === 'VEPBL' ? 'PUERTO CABELLO' : 'LA GUAIRA'
    const referenciaCompleta = `${data.puertoDescarga} ${codigoFormateado} ${puertoNombre}/${naviera.nombre}/${buque.nombre}`

    // Actualizamos campos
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
}