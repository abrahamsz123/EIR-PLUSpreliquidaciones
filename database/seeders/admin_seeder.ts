import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Usuario from '#models/user'

export default class extends BaseSeeder {
  public async run() {
    await Usuario.updateOrCreate(
      // Condición de búsqueda única para evitar duplicar el registro
      { correo: 'admin@eirplus.com' }, 
      {
        nombre: 'Administrador Sistema',
        correo: 'admin@eirplus.com',
        contrasena: 'adminEirPlus2026', 
      }
    )
  }
}