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
import puppeteer from 'puppeteer'
import { readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'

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
    if (request.method() === 'GET') return response.redirect().toRoute('preliquidaciones.crear')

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
    
    // CAMBIO: Ahora recibimos los objetos completos de BL, no solo IDs
    const gastosBlFinales = data.gastosBlFinales || [] 

    const bcvRates = await this.getBcvRates()

    // --- NUEVO CÁLCULO DE DEMORA CON AJUSTES ---
    const ajustesDemora = data.ajustesDemora || []
    const montoDemoraBase = demorasProcesadas.reduce((acc: number, d: any) => acc + Number(d.monto || 0), 0)
    const sumaAjustes = ajustesDemora.reduce((acc: number, a: any) => acc + Number(a.monto || 0), 0)
    // Se suma la base con el ajuste (los descuentos vienen en negativo y se restarán solos)
    const montoDemoraTotal = Math.max(0, montoDemoraBase + sumaAjustes)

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
      ajustesDemora, // <-- ESTA LÍNEA ES NUEVA
      seguros: segurosProcesados,
      gastosBl: gastosBlFinales, // Los pasamos directo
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

      const usdRaw = parseFloat(usdText) || 0
      const eurRaw = parseFloat(eurText) || 0

    // 2. Retornamos las tasas aplicando el redondeo matemático estricto a 2 decimales
    return {
      usd: Math.round(usdRaw * 100) / 100,
      eur: Math.round(eurRaw * 100) / 100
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
      // --- 1. LÓGICA DE REVERSIÓN A DÓLARES (RECOMENDACIÓN APLICADA) ---
      // Esta función toma el monto que el usuario ve en pantalla (Bs, € o $)
      // y lo devuelve a su valor exacto en Dólares con todos sus decimales para la BDD.
      const reverseToUsd = (montoVisual: number) => {
        const monto = Number(montoVisual || 0)
        if (data.moneda === 'Bolivar') {
          return monto / Number(data.tasaBcv || 1)
        } else if (data.moneda === 'Euro') {
          // Triangulación inversa: De Euro a Bs, y de Bs a Dólar
          const enBs = monto * Number(data.tasaEurBcv || 1)
          return enBs / Number(data.tasaBcv || 1)
        }
        return monto // Si es Dólar, se queda igual
      }

      // --- 2. GUARDADO DE LA CABECERA ---
      const pre = new Preliquidacion()
      pre.blHouseId = data.houseId
      pre.usuarioId = auth.user?.id || 1 
      pre.status = 'Creado'
      pre.moneda = data.moneda
      pre.tasaDolar = data.tasaBcv   
      pre.tasaEuro = data.tasaEurBcv 
      pre.fechaSolicitud = DateTime.now().setZone('America/Caracas')
      pre.fechaDevolucion = DateTime.fromISO(data.fechaHasta)
      
      // Aplicamos la reversión a Dólares para los campos de la base de datos
      pre.baseImponibleTotal = reverseToUsd(data.calculos.baseImponible)
      pre.montoExentoTotal = reverseToUsd(data.calculos.montoExento)
      pre.subTotal = reverseToUsd(data.calculos.subTotal)
      pre.ivaTotal = reverseToUsd(data.calculos.iva)
      pre.tasaIvaUsada = data.calculos.tasaIva
      pre.totalPreliquidacion = reverseToUsd(data.calculos.total)
      pre.totalGeneral = reverseToUsd(data.calculos.total)

      const lastRecord = await db.from('preliquidaciones').orderBy('id', 'desc').first()
      const nextNumber = lastRecord ? (Number(lastRecord.numero_control) + 1) : 1
      pre.numeroControl = String(nextNumber)

      pre.useTransaction(trx)
      await pre.save()

      // --- 3. GUARDADO DE EQUIPOS ---
      if (data.incDemora || data.incSeguro) {
        for (const item of data.demorasFull) {
          const infoEq = await Equipo.query().where('codigo_equipo', item.equipo).preload('tipoEquipo').first()
          const eq = new PreliquidacionEquipo()
          
          eq.preliquidacionId = pre.id
          eq.equipoId = infoEq?.id || item.id
          eq.codigoEquipo = item.equipo
          eq.tipoEquipoSiglas = infoEq?.tipoEquipo?.siglas || item.tipo
          
          eq.diasLibres = data.incDemora ? item.diasLibres : 0
          eq.diasPasados = data.incDemora ? item.diasPasados : 0
          eq.diasDemora = data.incDemora ? item.diasDemora : 0
          eq.fechaDesde = data.incDemora ? (DateTime.fromFormat(item.desde, 'd/M/yyyy') as any) : null
          eq.fechaHasta = data.incDemora ? (DateTime.fromFormat(item.hasta, 'd/M/yyyy') as any) : null
          eq.tarifaSnapshot = data.incDemora ? item.tarifa : 'N/A'
          
          // Los arrays que vienen de 'demorasFull' y 'segurosFull' ya están en dólares originales, 
          // así que no necesitan ser revertidos. Se guardan directos.
          eq.montoDemora = data.incDemora ? item.monto : 0
          eq.montoSeguro = data.incSeguro ? (data.segurosFull?.find((s: any) => s.equipo === item.equipo)?.monto || 0) : 0
          
          eq.useTransaction(trx)
          await eq.save()
        }
      }

      // --- 4. GUARDADO DE GASTOS ---
      if (data.incGastosBl && data.gastosBl) {
        for (const g of data.gastosBl) {
          const dg = new PreliquidacionDetalleGasto()
          dg.preliquidacionId = pre.id
          dg.tipoGasto = 'POR_BL'
          dg.concepto = g.concepto
          // g.monto viene en dólares del arreglo original
          dg.montoOriginal = g.monto
          dg.montoUnitario = g.monto
          dg.cantidad = 1
          dg.montoIva = g.monto * pre.tasaIvaUsada
          dg.montoConvertido = g.monto * (1 + pre.tasaIvaUsada)
          dg.useTransaction(trx)
          await dg.save()
        }
      }

      if (data.incGastosEq && data.gastosEq) {
        for (const g of data.gastosEq) {
          const dg = new PreliquidacionDetalleGasto()
          const unitario = Number(g.montoTotal || 0) / Number(g.cantidad || 1)
          dg.preliquidacionId = pre.id
          dg.tipoGasto = 'POR_EQUIPO'
          dg.concepto = g.concepto
          // unitario viene en dólares del arreglo original
          dg.montoOriginal = unitario
          dg.montoUnitario = unitario
          dg.cantidad = g.cantidad
          dg.montoIva = unitario * pre.tasaIvaUsada
          dg.montoConvertido = g.montoTotal 
          dg.tipoEquipoSiglas = g.tipo
          dg.useTransaction(trx)
          await dg.save()
        }
      }

      if (data.ajustesDemoraFull && data.ajustesDemoraFull.length > 0) {
        for (const a of data.ajustesDemoraFull) {
          const dg = new PreliquidacionDetalleGasto()
          dg.preliquidacionId = pre.id
          dg.tipoGasto = 'AJUSTE_DEMORA'
          dg.concepto = a.concepto
          dg.montoOriginal = a.monto
          dg.montoUnitario = a.monto
          dg.cantidad = 1
          dg.montoIva = 0 // La demora es exenta, el ajuste también
          dg.montoConvertido = a.monto
          dg.useTransaction(trx)
          await dg.save()
        }
      }

      await trx.commit()
      return response.json({ success: true, id: pre.id, numeroControl: pre.numeroControl, status: pre.status })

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
    id: pre.id,
    house: pre.house.toJSON(),
    demoras: pre.equipos.map(e => ({
      equipo: e.codigoEquipo,
      tipo: e.tipoEquipoSiglas,
      // CORRECCIÓN: Validamos si la fecha existe antes de formatear
      desde: e.fechaDesde ? e.fechaDesde.toFormat('dd/MM/yyyy') : '---',
      hasta: e.fechaHasta ? e.fechaHasta.toFormat('dd/MM/yyyy') : '---',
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
    ajustesDemora: pre.detalles
      .filter(d => d.tipoGasto === 'AJUSTE_DEMORA')
      .map(d => ({ concepto: d.concepto, monto: Number(d.montoUnitario || 0) })),
    fechaHasta: pre.fechaDevolucion.toISODate(),
    fechaSolicitud: pre.fechaSolicitud.toISODate(),
    bcvRates: { usd: pre.tasaDolar, eur: pre.tasaEuro },
    monedaGuardada: pre.moneda,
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

  public async actualizarStatus({ params, request, response }: HttpContext) {
    const pre = await Preliquidacion.findOrFail(params.id)
    pre.status = request.input('status')
    await pre.save()
    return response.redirect().back()
  }

  public async generarPdf({ params, response, view }: HttpContext) {
  const pre = await Preliquidacion.query()
    .where('id', params.id)
    .preload('house', (h) => {
      h.preload('master', (m) => m.preload('viaje', (v) => v.preload('naviera').preload('buque')))
      h.preload('consignatario')
      h.preload('consolidador')
    })
    .preload('equipos')
    .preload('detalles')
    .firstOrFail()

  // LOGO
  const logoPath = app.makePath('public/logo.jpg')
  let logoBase64 = ''
  try {
    const bitmap = await readFile(logoPath)
    logoBase64 = `data:image/jpeg;base64,${bitmap.toString('base64')}`
  } catch (e) { console.error("Logo error") }

  const tasaDolar = pre.tasaDolar
  const tasaEuro = pre.tasaEuro
  const moneda = pre.moneda
  const simbolo = moneda === 'Bolivar' ? 'Bs' : (moneda === 'Euro' ? '€' : '$')

  const fM = (m: number) => {
    let valor = Number(m)
    if (moneda === 'Bolivar') {
      valor = Math.round((m * tasaDolar) * 100) / 100
    } else if (moneda === 'Euro') {
      // Triangulación oficial: (Monto $ * Tasa USD) / Tasa EUR
      const enBs = Math.round((m * tasaDolar) * 100) / 100
      valor = Math.round((enBs / (tasaEuro || 1)) * 100) / 100
    } else {
      valor = Math.round(m * 100) / 100
    }
    
    const limpio = isNaN(Number(valor)) ? 0 : Number(valor)
    return limpio.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  // SOLUCIÓN HORA EXACTA: Usamos createdAt en lugar de fechaSolicitud
  const horaSolicitud = pre.fechaSolicitud
      .setZone('America/Caracas') 
      .setLocale('es')
      .toFormat('dd-MM-yyyy hh:mm:ss a')

  const labelIva = `${(Number(pre.tasaIvaUsada) * 100).toFixed(0)}%`

  // --- MOTOR DE RECÁLCULO EXACTO PARA EL PDF (ESPEJO DE REACT) ---
  const tasaIvaRef = Number(pre.tasaIvaUsada || 0)
  const gastosBlCalc = pre.detalles.filter(d => d.tipoGasto === 'POR_BL')
  const gastosEqCalc = pre.detalles.filter(d => d.tipoGasto === 'POR_EQUIPO')

  const convertPuro = (montoUsd: number) => {
    let valorFinal = Number(montoUsd)
    if (moneda === 'Bolivar') {
      valorFinal = Math.round((montoUsd * tasaDolar) * 100) / 100
    } else if (moneda === 'Euro') {
      const enBs = Math.round((montoUsd * tasaDolar) * 100) / 100
      valorFinal = Math.round((enBs / (tasaEuro || 1)) * 100) / 100
    } else {
      valorFinal = Math.round(montoUsd * 100) / 100
    }
    return isNaN(valorFinal) ? 0 : valorFinal
  }

  const totalBlIva = gastosBlCalc.reduce((acc: number, g: any) => {
    const unitario = convertPuro(Number(g.montoUnitario || 0))
    const iva = Math.round((unitario * tasaIvaRef) * 100) / 100
    return acc + iva
  }, 0)

  const totalEqIva = gastosEqCalc.reduce((acc: number, g: any) => {
    const cantidad = Number(g.cantidad || 1)
    const unitarioUsd = Number(g.montoUnitario || 0)
    const unitarioLocal = convertPuro(unitarioUsd)
    const ivaLocal = Math.round((unitarioLocal * tasaIvaRef) * 100) / 100
    const localIvaRow = Math.round((ivaLocal * cantidad) * 100) / 100
    return acc + localIvaRow
  }, 0)

  const ivaRecalculado = Math.round((totalBlIva + totalEqIva) * 100) / 100
  const subTotalLocal = convertPuro(Number(pre.subTotal || 0))
  const totalRecalculado = Math.round((subTotalLocal + ivaRecalculado) * 100) / 100
  // --- FIN DEL RECÁLCULO ---

  const data = {
    pre,
    logo: logoBase64,
    simbolo,
    horaSolicitud,
    labelIva,
    viajeTexto: `${pre.house.master.viaje.buque.nombre} ${pre.house.master.viaje.codigo || pre.house.master.viaje.codigo || ''}`,
    demoras: pre.equipos.filter(e => Number(e.montoDemora) > 0),
    seguros: pre.equipos.filter(e => Number(e.montoSeguro) > 0),
    gastosBl: gastosBlCalc,
    gastosEq: gastosEqCalc,
    ajustesDemora: pre.detalles.filter(d => d.tipoGasto === 'AJUSTE_DEMORA'),
    fM,
    ivaPdfExacto: ivaRecalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    totalPdfExacto: totalRecalculado.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    gastosAgrupados: gastosEqCalc.reduce((acc: any, g: any) => {
        if (!acc[g.tipoEquipoSiglas]) acc[g.tipoEquipoSiglas] = []
        acc[g.tipoEquipoSiglas].push(g); return acc
      }, {})
  }

  const html = await view.render('pdf/preliquidacion', data)
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] })
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'load' })
  
  const pdfBuffer = await page.pdf({
    format: 'Letter',
    printBackground: true,
    margin: { top: '0', bottom: '0', left: '0', right: '0' }
  })

  await browser.close()
  response.header('Content-Type', 'application/pdf')
  response.header('Content-Disposition', `inline; filename="EIRPLUS_Preliqui_${pre.numeroControl}.pdf"`)
  return response.send(pdfBuffer)
  }
}