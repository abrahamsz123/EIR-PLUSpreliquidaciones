import Buque from '#models/buque'
import type { HttpContext } from '@adonisjs/core/http'

export default class BuquesController {
  public async store({ request, response }: HttpContext) {
    // 1. Validamos y extraemos los datos del modal
    const data = request.only(['nombre', 'tipo', 'navieraId', 'referencia'])

    // 2. Guardamos en la tabla 'buques' de PostgreSQL
    await Buque.create({
      nombre: data.nombre.toUpperCase(), // Lo guardamos en mayúsculas por orden
      tipo: data.tipo,
      navieraId: data.navieraId,
      referencia: data.referencia
    })

    // 3. Regresamos a la página anterior. 
    // Inertia recargará los datos y el nuevo buque aparecerá en el select.
    return response.redirect().back()
  }
}