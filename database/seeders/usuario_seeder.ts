import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Usuario from '#models/user'

export default class extends BaseSeeder {
  public async run() {

    await Usuario.updateOrCreate(
      { correo: 'abrahamsz210803@gmail.com' }, 
      {
        nombre: 'Abraham Santana',
        correo: 'abrahamsz210803@gmail.com',
        contrasena: '1234', 
      }
    )

    await Usuario.updateOrCreate(
      { correo: 'test@eirplus.com' }, 
      {
        nombre: 'Usuario de Prueba',
        correo: 'test@eirplus.com',
        contrasena: 'abcd', // Otra clave para probar
      }
    )
  }
}