import type { HttpContext } from '@adonisjs/core/http'
import Naviera from '#models/naviera'
import BlHouse from '#models/bl_house'
import BlMaster from '#models/bl_master'
import Equipo from '#models/equipo'
import Entidad from '#models/entidad'

export default class PreliquidacionesController {
  public async crear({ inertia }: HttpContext) {
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    return inertia.render('PreliquidarPage', { 
      navieras: navieras.map(n => n.toJSON()) 
    })
  }

  public async sugerir({ request, response }: HttpContext) {
    // Aseguramos que query sea un string
    const tipo = request.input('tipo')
    const query = String(request.input('query') || '')
    
    if (!query || query.length < 4) return response.json([])

    const term = `%${query.toUpperCase().trim()}%`
    let sugerencias: string[] = []

    if (tipo === 'Por equipo') {
      const equipos = await Equipo.query().where('codigo_equipo', 'like', term).limit(10)
      sugerencias = equipos.map(e => e.codigoEquipo) 
    } else if (tipo === 'Por código bl') {
      const houses = await BlHouse.query().where('codigo_bl', 'like', term).limit(5)
      const masters = await BlMaster.query().where('codigo_bl', 'like', term).limit(5)
      sugerencias = [...houses.map(h => h.codigoBl), ...masters.map(m => m.codigoBl)]
    } else if (tipo === 'Por consolidador') {
      const cons = await Entidad.query()
        .where('tipo_entidad', 'CONSOLIDADOR')
        .where('nombre', 'like', term)
        .limit(10)
      sugerencias = cons.map(c => c.nombre)
    }

    return response.json([...new Set(sugerencias)])
  }

  public async buscar({ request, response }: HttpContext) {
    const tipo = request.input('tipo')
    const navieraId = request.input('navieraId')
    // Blindaje contra el error TypeError: query.toUpperCase is not a function
    const query = String(request.input('query') || '').trim()

    if (!query && !navieraId) return response.json([])

    const consulta = BlHouse.query()
      .preload('consignatario')
      .preload('consolidador')
      .preload('equipos', (e) => e.preload('tipoEquipo'))
      .preload('master', (m) => m.preload('viaje', (v) => v.preload('naviera')))

    // 1. Filtro por Naviera (Si existe)
    if (navieraId) {
      consulta.whereHas('master', (m) => {
        m.whereHas('viaje', (v) => v.where('naviera_id', navieraId))
      })
    }

    // 2. Filtro por el texto ingresado
    if (query) {
      const busqueda = query.toUpperCase()
      if (tipo === 'Por equipo') {
        consulta.whereHas('equipos', (e) => e.where('codigo_equipo', 'like', `%${busqueda}%`))
      } else if (tipo === 'Por código bl') {
        consulta.where((q) => {
          q.where('codigo_bl', 'like', `%${busqueda}%`)
           .orWhereHas('master', (m) => m.where('codigo_bl', 'like', `%${busqueda}%`))
        })
      } else if (tipo === 'Por consolidador') {
        // Buscamos en la relación 'consolidador' definida en tu modelo BlHouse
        consulta.whereHas('consolidador', (c) => {
          c.where('nombre', 'like', `%${busqueda}%`)
        })
      }
    }

    const resultados = await consulta.orderBy('created_at', 'desc').limit(50)
    return response.json(resultados)
  }

  public async configurarFormulario({ inertia, params, request, response }: HttpContext) {
    const houseId = params.id
    const equiposIdsRaw = request.input('equipos') 
    const fechaHasta = request.input('fechaHasta') 
    
    if (!equiposIdsRaw) return response.redirect().back()
    const equiposIds = String(equiposIdsRaw).split(',').map(Number)

    const house = await BlHouse.query()
      .where('id', houseId)
      .preload('master', (m) => m.preload('viaje', (v) => v.preload('naviera').preload('buque')))
      .preload('consignatario')
      .preload('consolidador')
      .preload('embarcador')
      .preload('puerto')
      .preload('contrato', (c) => {
        c.preload('grupoGasto', (g) => g.preload('detalles')) 
        c.preload('condicionesEquipo', (ce) => { 
          ce.preload('tipoEquipo')
          ce.preload('grupoGasto', (g) => g.preload('detalles'))
        })
      })
      .firstOrFail()

    if (!house.contrato) return response.redirect().back()

    const equipos = await Equipo.query()
      .whereIn('id', equiposIds)
      .preload('tipoEquipo')

    // Mapeamos equipos con TODAS sus reglas de demora del contrato
    const equiposConData = equipos.map(eq => {
      const reglas = house.contrato.condicionesEquipo.filter(c => c.tipoEquipoId === eq.tipoEquipoId)
      return {
        ...eq.toJSON(),
        reglas: reglas.map(r => r.toJSON())
      }
    })

    const tiposSeleccionados = [...new Set(equipos.map(e => e.tipoEquipo.siglas))]

    return inertia.render('PreliquidacionesFormPage', {
      house: house.toJSON(),
      equipos: equiposConData,
      tiposSeleccionados,
      gastosBl: house.contrato.grupoGasto?.detalles || [],
      fechaHasta
    })
  }

}