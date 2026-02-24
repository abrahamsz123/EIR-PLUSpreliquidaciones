import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Naviera from '#models/naviera'

export default class extends BaseSeeder {
  public async run() {
    await Naviera.updateOrCreateMany('nombre', [
      { nombre: 'MAERSK VENEZUELA, C.A.' },
      { nombre: 'MSC VENEZUELA, C.A.' },
      { nombre: 'CMA CGM VENEZUELA, C.A.' },
      { nombre: 'HAPAG-LLOYD VENEZUELA, C.A.' },
      { nombre: 'EVERGREEN VENEZUELA, C.A.' },
      { nombre: 'HAMBURG SÜD VENEZUELA, C.A.' },
      { nombre: 'ZIM VENEZUELA, C.A.' },
      { nombre: 'ONE VENEZUELA, C.A.' },
      { nombre: 'YANG MING VENEZUELA, C.A.' },
      { nombre: 'HMM VENEZUELA, C.A.' },
    ])
  }
}