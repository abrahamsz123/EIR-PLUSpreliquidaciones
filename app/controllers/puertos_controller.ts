import Puerto from '#models/puerto'
import type { HttpContext } from '@adonisjs/core/http'

export default class PuertosController {
  public async store({ request, response, session }: HttpContext) {
    // 1. Extraemos el nombre y limpiamos espacios en blanco a los lados
    const data = request.only(['nombre'])
    
    if (!data.nombre) {
      return response.redirect().back()
    }

    const nombreLimpio = data.nombre.trim().toUpperCase()

    // 2. BUSQUEDA BLINDADA
    // Usamos whereRaw para asegurar que la base de datos compare exactamente en mayúsculas
    const existente = await Puerto.query()
      .whereRaw('UPPER(nombre) = ?', [nombreLimpio])
      .first()

    if (existente) {
      // 3. Enviamos el error a la sesión para que React lo pinte en rojo
      session.flash('errors', { 
        nombre: `El puerto "${nombreLimpio}" ya existe en la base de datos.` 
      })
      return response.redirect().back()
    }

    // 4. Si llegamos aquí, es porque es único. Guardamos.
    await Puerto.create({ nombre: nombreLimpio })
    
    return response.redirect().back()
  }
}