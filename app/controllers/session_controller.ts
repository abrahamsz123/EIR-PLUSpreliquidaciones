import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class SessionController {
  public async store({ request, auth, response }: HttpContext) {
    const { correo, contrasena } = request.only(['correo', 'contrasena'])

    try {
      // Ahora este método ya no debería estar en rojo
      const user = await User.verifyCredentials(correo, contrasena)
      
      await auth.use('web').login(user)

      return response.redirect().toPath('/dashboard')
    } catch (error) {
      return response.badRequest('Credenciales inválidas')
    }
  }

  public async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    return response.redirect().toPath('/')
  }
}