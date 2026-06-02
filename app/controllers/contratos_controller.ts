import type { HttpContext } from '@adonisjs/core/http'
import Contrato from '#models/contrato'
import GrupoGasto from '#models/grupo_gasto'
import DetalleGasto from '#models/detalle_gasto'
import CondicionPorTipoEquipo from '#models/condicion_por_tipo_equipo'
import Naviera from '#models/naviera'
import Entidad from '#models/entidad'
import TipoEquipo from '#models/tipo_equipo'
import db from '@adonisjs/lucid/services/db'

export default class ContratosController {
  
  /**
   * Muestra el directorio de contratos existentes con sus relaciones profundas
   */
  public async index({ inertia }: HttpContext) {
    const contratos = await Contrato.query()
      .preload('naviera')
      .preload('consolidador')
      .preload('grupoGasto', (q) => q.preload('detalles'))
      .preload('condicionesEquipo', (q) => {
        q.preload('tipoEquipo')
        q.preload('grupoGasto', (g) => g.preload('detalles'))
      })
      .orderBy('id', 'desc')

    // --- AGREGA ESTAS LÍNEAS AQUÍ ABAJO PARA LOS SELECTORES ---
    const navieras = await Naviera.query().orderBy('nombre', 'asc')
    const consolidadores = await Entidad.query().where('tipo_entidad', 'CONSOLIDADOR').orderBy('nombre', 'asc')
    const tipoEquipos = await TipoEquipo.query().orderBy('siglas', 'asc')

    return inertia.render('ContratosPage', {
      contratos: contratos.map(c => c.toJSON()),
      navieras: navieras.map(n => n.toJSON()),
      consolidadores: consolidadores.map(co => co.toJSON()),
      tipoEquipos: tipoEquipos.map(t => t.toJSON())
    })
  }

  // --- AGREGA ESTA NUEVA FUNCIÓN COMPLETA ABAJO DE TU INDEX ---
  public async store({ request, response, session }: HttpContext) {
    const payload = request.all()
    
    // VALIDACIÓN: Evitar números de contrato duplicados
    const existeContrato = await Contrato.query().where('numero_contrato', payload.numeroContrato).first()
    if (existeContrato) {
      session.flash('errors', { numeroContrato: `El número ${payload.numeroContrato} ya está asignado a otro contrato.` })
      return response.redirect().back()
    }

    const trx = await db.transaction()
    try {
      const valorIvaDecimal = Number(payload.ivaGlobal || 16) / 100

      const grupoBL = await GrupoGasto.create({ nombre: `Gastos Administrativos (Por BL) - ${payload.nombreContrato} ${payload.numeroContrato}` }, { client: trx })
      for (const g of payload.gastosBl || []) {
        await DetalleGasto.create({ grupoGastosId: grupoBL.id, concepto: g.concepto, monto: Number(g.monto || 0), iva: valorIvaDecimal, periodicidad: 'Por BL', moneda: 'USD' }, { client: trx })
      }

      const grupoEquipo = await GrupoGasto.create({ nombre: `Gastos Operativos (Por Equipo) - ${payload.nombreContrato} ${payload.numeroContrato}` }, { client: trx })
      for (const g of payload.gastosEquipo || []) {
        await DetalleGasto.create({ grupoGastosId: grupoEquipo.id, concepto: g.concepto, monto: Number(g.monto || 0), iva: valorIvaDecimal, periodicidad: 'Por Equipo', moneda: 'USD' }, { client: trx })
      }

      const contrato = await Contrato.create({
        navieraId: Number(payload.navieraId), consolidadorId: Number(payload.consolidadorId),
        nombreContrato: payload.nombreContrato.toUpperCase(), numeroContrato: payload.numeroContrato,
        referencia: payload.referencia ? payload.referencia.toUpperCase() : '',
        diaInicio: -1, haySeguro: true, hayDeposito: false, hayRecoveryFee: false,
        calculoDemora: 'Calendario', moneda: 'USD', grupoGastosId: grupoBL.id
      }, { client: trx })

      for (const c of payload.condiciones || []) {
        await CondicionPorTipoEquipo.create({
          contratoId: contrato.id, tipoEquipoId: Number(c.tipoEquipoId), grupoGastosId: grupoEquipo.id,
          diasLibres: Number(c.diasLibres || 0), montoDemoraDiaria: Number(c.montoDemoraDiaria || 0),
          intervalo: c.intervalo || '1-99', montoSeguro: Number(c.montoSeguro || 0),
          codigoFactura: `${payload.nombreContrato}-${c.tipoEquipoSiglas}-${payload.numeroContrato}`.toUpperCase(),
          cobertura: 0, deducible: 0, montoDeposito: 0, multa: 0, recoveryFee: 0
        }, { client: trx })
      }

      await trx.commit()
      return response.redirect().back()
    } catch (error) {
      await trx.rollback()
      session.flash('errors', { error: 'Error transaccional al guardar contrato.' })
      return response.redirect().back()
    }
  }

  // --- NUEVA FUNCIÓN: ACTUALIZAR CONTRATO ---
  public async update({ params, request, response, session }: HttpContext) {
    const payload = request.all()
    const contrato = await Contrato.findOrFail(params.id)

    // Validar duplicidad SOLO si el número de contrato cambió
    if (payload.numeroContrato !== contrato.numeroContrato) {
      const existe = await Contrato.query().where('numero_contrato', payload.numeroContrato).first()
      if (existe) {
        session.flash('errors', { numeroContrato: `El número ${payload.numeroContrato} ya está en uso.` })
        return response.redirect().back()
      }
    }

    const trx = await db.transaction()
    try {
      const valorIvaDecimal = Number(payload.ivaGlobal || 16) / 100

      // 1. Actualizar el Maestro
      contrato.useTransaction(trx)
      contrato.merge({
        navieraId: Number(payload.navieraId), consolidadorId: Number(payload.consolidadorId),
        nombreContrato: payload.nombreContrato.toUpperCase(), numeroContrato: payload.numeroContrato,
        referencia: payload.referencia ? payload.referencia.toUpperCase() : ''
      })
      await contrato.save()

      // 2. Recrear Gastos de BL para mantener limpieza relacional
      if (contrato.grupoGastosId) {
        await DetalleGasto.query().where('grupo_gastos_id', contrato.grupoGastosId).useTransaction(trx).delete()
        for (const g of payload.gastosBl || []) {
          await DetalleGasto.create({ grupoGastosId: contrato.grupoGastosId, concepto: g.concepto, monto: Number(g.monto || 0), iva: valorIvaDecimal, periodicidad: 'Por BL', moneda: 'USD' }, { client: trx })
        }
      }

      // 3. Obtener o crear grupo de equipo y recrear gastos y condiciones
      let grupoEquipoId = null
      const condicionesActuales = await CondicionPorTipoEquipo.query().where('contrato_id', contrato.id)
      if (condicionesActuales.length > 0 && condicionesActuales[0].grupoGastosId) {
        grupoEquipoId = condicionesActuales[0].grupoGastosId
      } else {
        const nuevoGrupoEq = await GrupoGasto.create({ nombre: `Gastos Operativos (Por Equipo) - ${contrato.nombreContrato}` }, { client: trx })
        grupoEquipoId = nuevoGrupoEq.id
      }

      await DetalleGasto.query().where('grupo_gastos_id', grupoEquipoId).useTransaction(trx).delete()
      for (const g of payload.gastosEquipo || []) {
        await DetalleGasto.create({ grupoGastosId: grupoEquipoId, concepto: g.concepto, monto: Number(g.monto || 0), iva: valorIvaDecimal, periodicidad: 'Por Equipo', moneda: 'USD' }, { client: trx })
      }

      await CondicionPorTipoEquipo.query().where('contrato_id', contrato.id).useTransaction(trx).delete()
      for (const c of payload.condiciones || []) {
        await CondicionPorTipoEquipo.create({
          contratoId: contrato.id, tipoEquipoId: Number(c.tipoEquipoId), grupoGastosId: grupoEquipoId,
          diasLibres: Number(c.diasLibres || 0), montoDemoraDiaria: Number(c.montoDemoraDiaria || 0),
          intervalo: c.intervalo || '1-99', montoSeguro: Number(c.montoSeguro || 0),
          codigoFactura: `${payload.nombreContrato}-${c.tipoEquipoSiglas}-${payload.numeroContrato}`.toUpperCase(),
          cobertura: 0, deducible: 0, montoDeposito: 0, multa: 0, recoveryFee: 0
        }, { client: trx })
      }

      await trx.commit()
      return response.redirect().back()
    } catch (error) {
      await trx.rollback()
      session.flash('errors', { error: 'Error al actualizar.' })
      return response.redirect().back()
    }
  }

  // --- NUEVA FUNCIÓN: DUPLICAR CONTRATO ---
  public async duplicate({ params, request, response, session }: HttpContext) {
    const payload = request.all()
    const existe = await Contrato.query().where('numero_contrato', payload.numeroContrato).first()
    if (existe) {
      session.flash('errors', { numeroContrato: `El número ${payload.numeroContrato} ya está en uso.` })
      return response.redirect().back()
    }

    const original = await Contrato.query().where('id', params.id).preload('grupoGasto', (q) => q.preload('detalles')).preload('condicionesEquipo', (q) => q.preload('grupoGasto', (g) => g.preload('detalles'))).firstOrFail()
    const trx = await db.transaction()

    try {
      const grupoBL = await GrupoGasto.create({ nombre: `Gastos Administrativos - ${payload.nombreContrato} ${payload.numeroContrato}` }, { client: trx })
      if (original.grupoGasto?.detalles) {
        for (const d of original.grupoGasto.detalles) { await DetalleGasto.create({ grupoGastosId: grupoBL.id, concepto: d.concepto, monto: d.monto, iva: d.iva, periodicidad: d.periodicidad, moneda: d.moneda }, { client: trx }) }
      }

      const grupoEqOriginal = original.condicionesEquipo[0]?.grupoGasto
      const grupoEq = await GrupoGasto.create({ nombre: `Gastos Operativos - ${payload.nombreContrato} ${payload.numeroContrato}` }, { client: trx })
      if (grupoEqOriginal?.detalles) {
        for (const d of grupoEqOriginal.detalles) { await DetalleGasto.create({ grupoGastosId: grupoEq.id, concepto: d.concepto, monto: d.monto, iva: d.iva, periodicidad: d.periodicidad, moneda: d.moneda }, { client: trx }) }
      }

      const nuevoContrato = await Contrato.create({
        navieraId: original.navieraId, consolidadorId: original.consolidadorId, nombreContrato: payload.nombreContrato.toUpperCase(),
        numeroContrato: payload.numeroContrato, referencia: `COPIA DE ${original.nombreContrato}`,
        diaInicio: original.diaInicio, haySeguro: original.haySeguro, hayDeposito: original.hayDeposito, hayRecoveryFee: original.hayRecoveryFee,
        calculoDemora: original.calculoDemora, moneda: original.moneda, grupoGastosId: grupoBL.id
      }, { client: trx })

      for (const c of original.condicionesEquipo) {
        await CondicionPorTipoEquipo.create({
          contratoId: nuevoContrato.id, tipoEquipoId: c.tipoEquipoId, grupoGastosId: grupoEq.id, diasLibres: c.diasLibres, montoDemoraDiaria: c.montoDemoraDiaria,
          intervalo: c.intervalo, montoSeguro: c.montoSeguro, codigoFactura: `${payload.nombreContrato}-COPIA-${payload.numeroContrato}`.toUpperCase(),
          cobertura: c.cobertura, deducible: c.deducible, montoDeposito: c.montoDeposito, multa: c.multa, recoveryFee: c.recoveryFee
        }, { client: trx })
      }

      await trx.commit()
      return response.redirect().back()
    } catch (error) {
      await trx.rollback()
      session.flash('errors', { error: 'Error al duplicar el contrato.' })
      return response.redirect().back()
    }
  }

  // --- NUEVA FUNCIÓN: ELIMINAR CONTRATO ---
  public async destroy({ params, response }: HttpContext) {
    const contrato = await Contrato.findOrFail(params.id)
    const grupoBlId = contrato.grupoGastosId
    
    // Obtenemos los grupos de equipos antes de borrar las condiciones
    const condiciones = await CondicionPorTipoEquipo.query().where('contrato_id', contrato.id)
    const grupoEqIds = [...new Set(condiciones.map(c => c.grupoGastosId).filter(Boolean))]

    // Borrado en cascada manual para no dejar basura
    await CondicionPorTipoEquipo.query().where('contrato_id', contrato.id).delete()
    await contrato.delete()

    if (grupoBlId) {
      await DetalleGasto.query().where('grupo_gastos_id', grupoBlId).delete()
      await GrupoGasto.query().where('id', grupoBlId).delete()
    }
    for (const id of grupoEqIds) {
      await DetalleGasto.query().where('grupo_gastos_id', id!).delete()
      await GrupoGasto.query().where('id', id!).delete()
    }

    return response.redirect().back()
  }
}