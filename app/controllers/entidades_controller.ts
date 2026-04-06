import Entidad from '#models/entidad'
import DireccionFiscal from '#models/direccion_fiscal'
import db from '@adonisjs/lucid/services/db'
import type { HttpContext } from '@adonisjs/core/http'

export default class EntidadesController {
  public async store({ request, response, session }: HttpContext) {
    const data = request.only(['nombre', 'tipoEntidad'])
    const nombreMayuscula = data.nombre.toUpperCase()

    const entidadExistente = await Entidad.findBy('nombre', nombreMayuscula)

    if (entidadExistente) {
      // 1. Mensaje para Embarcadores
      session.flash('errors', { nombre: 'Este embarcador ya está registrado.' })
      return response.redirect().back()
    }

    await Entidad.create({
      nombre: nombreMayuscula,
      tipoEntidad: data.tipoEntidad || 'EMBARCADOR',
      tipoPersona: 'J',
      rif: `J-${Math.floor(Math.random() * 100000000)}`,
      statusPago: 'Solvente',
      contribuyenteEspecial: false
    })

    return response.redirect().back()
  }

  public async storeConsignatario({ request, response, session }: HttpContext) {
    const data = request.all()
    const nombreMayuscula = data.nombre.toUpperCase()

    const existente = await Entidad.query()
      .where('nombre', nombreMayuscula)
      .where('tipo_entidad', 'CONSIGNATARIO')
      .first()

    if (existente) {
      // 2. Mensaje para Consignatarios
      session.flash('errors', { nombre: 'Este consignatario ya se encuentra registrado.' })
      return response.redirect().back()
    }

    const trx = await db.transaction()

    try {
      const entidad = new Entidad()
      entidad.nombre = nombreMayuscula
      entidad.tipoPersona = data.tipoPersona
      entidad.rif = data.rif
      entidad.statusPago = data.statusPago
      entidad.contribuyenteEspecial = data.contribuyenteEspecial
      entidad.tipoEntidad = 'CONSIGNATARIO'
      
      entidad.useTransaction(trx)
      await entidad.save()

      const direccion = new DireccionFiscal()
      direccion.entidadId = entidad.id
      direccion.estado = data.estado.toUpperCase()
      direccion.ciudad = data.ciudad.toUpperCase()
      direccion.oficina = data.oficina.toUpperCase()
      direccion.codigoPostal = data.codigoPostal
      direccion.direccion = data.direccion.toUpperCase()

      direccion.useTransaction(trx)
      await direccion.save()

      await trx.commit()
      return response.redirect().back()

    } catch (error) {
      await trx.rollback()
      console.error(error)
      return response.status(500).send('Error al crear consignatario')
    }
  }

  public async storeConsolidador({ request, response, session }: HttpContext) {
  const data = request.all()
  const nombreMayuscula = data.nombre.toUpperCase()

  const existente = await Entidad.query()
    .where('nombre', nombreMayuscula)
    .where('tipo_entidad', 'CONSOLIDADOR')
    .first()

  if (existente) {
    session.flash('errors', { nombre: 'Este consolidador ya se encuentra registrado.' })
    return response.redirect().back()
  }

  const trx = await db.transaction()

  try {
    const entidad = new Entidad()
    entidad.nombre = nombreMayuscula
    entidad.tipoPersona = data.tipoPersona
    entidad.rif = data.rif
    entidad.statusPago = data.statusPago
    entidad.contribuyenteEspecial = data.contribuyenteEspecial
    entidad.tipoEntidad = 'CONSOLIDADOR' // Identificador para tus filtros
    
    entidad.useTransaction(trx)
    await entidad.save()

    const direccion = new DireccionFiscal()
    direccion.entidadId = entidad.id
    direccion.estado = data.estado.toUpperCase()
    direccion.ciudad = data.ciudad.toUpperCase()
    direccion.oficina = data.oficina.toUpperCase()
    direccion.codigoPostal = data.codigoPostal
    direccion.direccion = data.direccion.toUpperCase()

    direccion.useTransaction(trx)
    await direccion.save()

    await trx.commit()
    return response.redirect().back()

  } catch (error) {
    await trx.rollback()
    console.error(error)
    return response.status(500).send('Error al crear consolidador')
    }
  }
}