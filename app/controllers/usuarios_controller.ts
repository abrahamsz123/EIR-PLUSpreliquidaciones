import type { HttpContext } from '@adonisjs/core/http'
import Usuario from '#models/user'

export default class UsuariosController {
  
  public async index({ inertia }: HttpContext) {
    const usuarios = await Usuario.query().orderBy('id', 'desc')
    return inertia.render('UsuariosPage', { 
      usuarios: usuarios.map(u => u.toJSON()) 
    })
  }

  public async store({ request, response }: HttpContext) {
    // 1. Ahora aceptamos el campo 'rol'
    const data = request.only(['nombre', 'correo', 'contrasena', 'rol'])
    
    const existe = await Usuario.findBy('correo', data.correo)
    if (existe) {
      return response.redirect().back() 
    }

    await Usuario.create(data)
    return response.redirect().back()
  }

  public async update({ params, request, response }: HttpContext) {
    const usuario = await Usuario.findOrFail(params.id)
    // 2. Ahora aceptamos el campo 'rol'
    const data = request.only(['nombre', 'correo', 'contrasena', 'rol'])

    usuario.nombre = data.nombre
    usuario.correo = data.correo
    
    // Protegemos que nadie le quite el rol al Admin maestro accidentalmente
    if (usuario.correo !== 'admin@eirplus.com') {
      usuario.rol = data.rol
    }
    
    if (data.contrasena && data.contrasena.trim() !== '') {
      usuario.contrasena = data.contrasena
    }

    await usuario.save()
    return response.redirect().back()
  }

  public async destroy({ params, response }: HttpContext) {
    const usuario = await Usuario.findOrFail(params.id)
    
    if (usuario.correo !== 'admin@eirplus.com') {
      await usuario.delete()
    }
    
    return response.redirect().back()
  }
}