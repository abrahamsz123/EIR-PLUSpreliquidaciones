import Equipo from '#models/equipo'
import type { HttpContext } from '@adonisjs/core/http'

export default class EquiposController {
  // ... tu metodo store se mantiene igual ...
  public async store({ request, response, auth, session }: HttpContext) {
  const data = request.all()
  const codigo = data.codigoEquipo.toUpperCase().trim()

  // 1. VALIDACIÓN DE FORMATO (4 letras + 7 números)
  const regex = /^[A-Z]{4}\d{7}$/
  if (!regex.test(codigo)) {
    session.flash('errors', { codigoEquipo: 'Formato inválido. Use 4 letras y 7 números.' })
    return response.redirect().back()
  }

  // 2. VALIDACIÓN GLOBAL DE DUPLICADOS
  // Ahora buscamos en toda la tabla sin importar el BL
  const existeGlobal = await Equipo.findBy('codigo_equipo', codigo)

  if (existeGlobal) {
    session.flash('errors', { 
      codigoEquipo: `El equipo ${codigo} ya se encuentra registrado en el sistema.` 
    })
    return response.redirect().back()
  }

  // 3. CREACIÓN SI TODO ESTÁ OK
  await Equipo.create({
    blMasterId: data.blMasterId,
    tipoEquipoId: data.tipoEquipoId,
    usuarioId: auth.user!.id,
    codigoEquipo: codigo,
    status: 'Creado'
  })

  return response.redirect().back()
}

  // --- NUEVO MÉTODO: Para anular (borrar) el equipo ---
  public async destroy({ params, response, session }: HttpContext) {
    try {
      // 1. Buscamos el equipo por ID
      const equipo = await Equipo.findOrFail(params.id)

      // 2. Validaciones de seguridad (opcional, ej: que sea el mismo usuario o tenga permisos)
      // if (equipo.usuarioId !== auth.user!.id) {
      //   session.flash('errors', { general: 'No tienes permisos para esta operación.' })
      //   return response.redirect().back()
      // }

      // 3. Borramos físicamente de la base de datos
      await equipo.delete()

      // 4. Enviamos feedback visual de éxito
      session.flash('success', { general: 'El equipo fue anulado correctamente.' })
      
      // 5. Redirigimos back(), lo que refrescará la tabla en React
      return response.redirect().back()

    } catch (error) {
      console.error('Error al borrar equipo:', error)
      session.flash('errors', { general: 'Hubo un problema al anular el equipo.' })
      return response.redirect().back()
    }
  }

  public async asignarAHouse({ request, response }: HttpContext) {
    const { blHouseId, equipoIds } = request.all()

    // CORRECCIÓN: Usamos 'bl_house_id' (el nombre real en la BDD)
    await Equipo.query()
      .whereIn('id', equipoIds)
      .update({ bl_house_id: blHouseId })

    return response.redirect().back()
  }

  // NUEVO MÉTODO: Para quitar equipos del House y regresarlos al Master (rojos)
  public async desasignarDeHouse({ request, response }: HttpContext) {
    const { equipoIds } = request.all()

    await Equipo.query()
      .whereIn('id', equipoIds)
      .update({ bl_house_id: null }) // Al ser NULL, vuelven a salir en rojo en el Master

    return response.redirect().back()
  }

  public async index({ inertia }: HttpContext) {
  const equipos = await Equipo.query()
    .preload('tipoEquipo')
    .preload('house') 
    .preload('master')
    .preload('creador') // <-- ESTO TRAE EL NOMBRE REAL DEL USUARIO DESDE LA BDD
    .orderBy('codigo_equipo', 'asc')

  return inertia.render('BuscarEquipoPage', { 
    equipos: equipos.map(e => e.toJSON())
  })
  }

  public async show({ params, inertia }: HttpContext) {
  const equipo = await Equipo.query()
    .where('id', params.id)
    .preload('tipoEquipo')
    .preload('creador')
    .preload('master')
    .preload('house')
    .firstOrFail()

  return inertia.render('DetalleEquipoPage', { 
    equipo: equipo.toJSON() 
  })
}
}