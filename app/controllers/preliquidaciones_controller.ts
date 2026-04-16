import type { HttpContext } from '@adonisjs/core/http'
import Naviera from '#models/naviera'
import BlHouse from '#models/bl_house'
import BlMaster from '#models/bl_master'
import Equipo from '#models/equipo'
import Entidad from '#models/entidad'
import db from '@adonisjs/lucid/services/db' 
import axios from 'axios'
import * as cheerio from 'cheerio'
import https from 'https'
import Preliquidacion from '#models/preliquidacion'
import PreliquidacionEquipo from '#models/preliquidacion_equipo'
import PreliquidacionDetalleGasto from '#models/preliquidacion_detalle_gasto'
import { DateTime } from 'luxon'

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

  public async procesar({ inertia, request, response }: HttpContext) {
    // Si intentan refrescar (GET), redirigimos al buscador para evitar el crash
    if (request.method() === 'GET') {
      return response.redirect().toRoute('preliquidaciones.crear')
    }

    const data = request.all()
    const house = await BlHouse.query()
      .where('id', data.houseId)
      .preload('master', (m) => m.preload('viaje', (v) => v.preload('naviera').preload('buque')))
      .preload('consignatario')
      .preload('consolidador')
      .preload('contrato', (c) => {
        c.preload('grupoGasto', (g) => g.preload('detalles'))
      }) 
      .firstOrFail()

    const tasaIvaContrato = Number(house.contrato.grupoGasto?.detalles[0]?.iva || 0)
    const demorasProcesadas = data.demorasProcesadas || []
    const segurosProcesados = data.segurosProcesados || []
    const gastosEqProcesados = data.gastosEqProcesados || []
    const gastosBlFinales = await db.from('detalles_gastos').whereIn('id', data.gastosBlIds || [])

    const bcvRates = await this.getBcvRates()

    const montoDemoraTotal = demorasProcesadas.reduce((acc: number, d: any) => acc + Number(d.monto || 0), 0)
    const montoSeguroTotal = segurosProcesados.reduce((acc: number, s: any) => acc + Number(s.monto || 0), 0)
    const baseImponible = 
      gastosBlFinales.reduce((acc: number, g: any) => acc + Number(g.monto || 0), 0) +
      gastosEqProcesados.reduce((acc: number, g: any) => acc + Number(g.montoTotal || 0), 0)

    const montoExento = montoDemoraTotal + montoSeguroTotal
    const totalIva = baseImponible * tasaIvaContrato
    const totalGeneral = baseImponible + montoExento + totalIva

    return inertia.render('PreliquidacionPage', {
      house: house.toJSON(),
      demoras: demorasProcesadas,
      seguros: segurosProcesados,
      gastosBl: gastosBlFinales,
      gastosEq: gastosEqProcesados,
      fechaHasta: data.fechaHasta,
      bcvRates,
      calculos: {
        baseImponible,
        montoExento,
        subTotal: baseImponible + montoExento,
        iva: totalIva,
        total: totalGeneral,
        tasaIva: tasaIvaContrato
      }
    })
  }

  private async getBcvRates() {
    try {
      // Creamos un agente que ignore el error de certificado "unable to verify first certificate"
      const httpsAgent = new https.Agent({ rejectUnauthorized: false })

      const { data } = await axios.get('https://www.bcv.org.ve/', {
        timeout: 10000,
        httpsAgent, // <-- USAMOS EL AGENTE AQUÍ
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html',
        }
      })
      const $ = cheerio.load(data)
      const usdText = $('#dolar strong').text().trim().replace(',', '.')
      const eurText = $('#euro strong').text().trim().replace(',', '.')

      return {
        usd: parseFloat(usdText) || 0,
        eur: parseFloat(eurText) || 0
      }
    } catch (error: any) { 
      console.error('Error obteniendo tasas BCV:', error.message)
      return { usd: 0, eur: 0 }
    }
  }

  public async guardar({ request, response, auth }: HttpContext) {
    const data = request.all()
    const trx = await db.transaction()

    try {
      // 1. CABECERA
      const pre = new Preliquidacion()
      pre.blHouseId = data.houseId
      pre.usuarioId = auth.user?.id || 1 
      pre.status = 'Creado' // Estado inicial solicitado
      pre.moneda = data.moneda
      pre.tasaCambio = data.tasaBcv
      pre.fechaSolicitud = DateTime.now()
      pre.fechaDevolucion = DateTime.fromISO(data.fechaHasta)
      
      pre.baseImponibleTotal = data.calculos.baseImponible
      pre.montoExentoTotal = data.calculos.montoExento
      pre.subTotal = data.calculos.subTotal
      pre.ivaTotal = data.calculos.iva
      pre.tasaIvaUsada = data.calculos.tasaIva
      pre.totalPreliquidacion = data.calculos.total
      pre.totalGeneral = data.calculos.total

      // NÚMERO INCREMENTAL (1, 2, 3...)
      const lastRecord = await db.from('preliquidaciones').orderBy('id', 'desc').first()
      const nextNumber = lastRecord ? (Number(lastRecord.numero_control) + 1) : 1
      pre.numeroControl = String(nextNumber)

      pre.useTransaction(trx)
      await pre.save()

      // 2. EQUIPOS
      for (const item of data.demoras) {
        const infoEq = await Equipo.query().where('codigo_equipo', item.equipo).preload('tipoEquipo').first()
        const eq = new PreliquidacionEquipo()
        eq.fill({
          preliquidacionId: pre.id,
          equipoId: infoEq?.id || item.id, 
          codigoEquipo: item.equipo,
          tipoEquipoSiglas: infoEq?.tipoEquipo?.siglas || item.tipo,
          diasLibres: item.diasLibres || 7,
          diasPasados: item.diasPasados,
          diasDemora: item.diasDemora,
          fechaDesde: DateTime.fromFormat(item.desde, 'd/M/yyyy'),
          fechaHasta: DateTime.fromFormat(item.hasta, 'd/M/yyyy'),
          tarifaSnapshot: item.tarifa,
          montoDemora: item.monto,
          montoSeguro: data.seguros.find((s: any) => s.equipo === item.equipo)?.monto || 0
        })
        eq.useTransaction(trx)
        await eq.save()
      }

      // 3. GASTOS
      for (const g of data.gastosBl) {
        const dg = new PreliquidacionDetalleGasto()
        dg.fill({
          preliquidacionId: pre.id,
          tipoGasto: 'POR_BL',
          concepto: g.concepto,
          montoOriginal: g.monto,
          montoUnitario: g.monto,
          cantidad: 1,
          montoIva: g.monto * pre.tasaIvaUsada,
          montoConvertido: g.monto * (1 + pre.tasaIvaUsada)
        })
        dg.useTransaction(trx)
        await dg.save()
      }

      for (const g of data.gastosEq) {
        const dg = new PreliquidacionDetalleGasto()
        const unitario = Number(g.montoTotal || 0) / Number(g.cantidad || 1)
        dg.fill({
          preliquidacionId: pre.id,
          tipoGasto: 'POR_EQUIPO',
          concepto: g.concepto,
          montoOriginal: unitario,
          montoUnitario: unitario,
          cantidad: g.cantidad,
          montoIva: unitario * pre.tasaIvaUsada,
          montoConvertido: g.montoTotal, 
          tipoEquipoSiglas: g.tipo
        })
        dg.useTransaction(trx)
        await dg.save()
      }

      await trx.commit()

      // CAMBIO CLAVE: Respondemos con JSON para que la página NO se recargue
      return response.json({ 
        success: true, 
        numeroControl: pre.numeroControl, 
        status: pre.status 
      })

    } catch (error: any) {
      await trx.rollback()
      return response.status(500).json({ success: false, message: error.message })
    }
  }

  public async busqueda({ inertia, request }: HttpContext) {
    const q = request.input('q')

    // 1. Si el campo está vacío, enviamos resultados vacíos (Zona de respuesta limpia)
    if (!q || String(q).trim() === '') {
      return inertia.render('BuscarPreliquidacionPage', { 
        resultados: [], 
        filtros: { q: '' } 
      })
    }

    // 2. Búsqueda EXACTA por número de control
    // No usamos 'like', usamos '=' para que solo traiga la preliquidación que pides
    const consulta = Preliquidacion.query()
      .where('numero_control', String(q).trim()) 
      .preload('house', (h) => {
        h.preload('consolidador')
        h.preload('consignatario')
      })
      .preload('equipos')

    const resultados = await consulta

    // 3. Retornamos solo lo encontrado
    return inertia.render('BuscarPreliquidacionPage', {
      resultados: resultados.map(r => r.toJSON()),
      filtros: { q }
    })
  }

  public async ver({ inertia, params }: HttpContext) {
    const pre = await Preliquidacion.query()
      .where('id', params.id)
      .preload('house', (h) => {
        h.preload('master', (m) => m.preload('viaje', (v) => v.preload('naviera').preload('buque')))
        h.preload('consignatario')
        h.preload('consolidador')
        h.preload('contrato')
      })
      .preload('equipos')
      .preload('detalles')
      .firstOrFail()

    return inertia.render('VerPreliquidacionPage', {
      house: pre.house.toJSON(),
      demoras: pre.equipos.map(e => ({
        equipo: e.codigoEquipo,
        tipo: e.tipoEquipoSiglas,
        desde: e.fechaDesde.toFormat('dd/MM/yyyy'),
        hasta: e.fechaHasta.toFormat('dd/MM/yyyy'),
        diasLibres: e.diasLibres,
        diasPasados: e.diasPasados,
        diasDemora: e.diasDemora,
        tarifa: e.tarifaSnapshot,
        monto: e.montoDemora
      })),
      seguros: pre.equipos.map(e => ({
        equipo: e.codigoEquipo,
        tipo: e.tipoEquipoSiglas,
        monto: e.montoSeguro
      })),
      gastosBl: pre.detalles
        .filter(d => d.tipoGasto === 'POR_BL')
        .map(d => ({ concepto: d.concepto, monto: d.montoUnitario })),
      gastosEq: pre.detalles
        .filter(d => d.tipoGasto === 'POR_EQUIPO')
        .map(d => ({
          concepto: d.concepto,
          tipo: d.tipoEquipoSiglas,
          cantidad: d.cantidad,
          montoTotal: d.montoConvertido
        })),
      fechaHasta: pre.fechaDevolucion.toISODate(),
      // PASAMOS LA FECHA DE SOLICITUD REAL
      fechaSolicitud: pre.fechaSolicitud.toISODate(), 
      bcvRates: { usd: pre.tasaCambio, eur: 0 },
      monedaGuardada: pre.moneda, // Enviamos la moneda original
      calculos: {
        baseImponible: pre.baseImponibleTotal,
        montoExento: pre.montoExentoTotal,
        subTotal: pre.subTotal,
        iva: pre.ivaTotal,
        total: pre.totalGeneral,
        tasaIva: pre.tasaIvaUsada
      },
      numeroControl: pre.numeroControl,
      status: pre.status
    })
  }
}