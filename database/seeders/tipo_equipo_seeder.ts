import { BaseSeeder } from '@adonisjs/lucid/seeders'
import TipoEquipo from '#models/tipo_equipo'

export default class extends BaseSeeder {
  public async run() {
    // Usamos createMany para insertar todos de un solo golpe
    await TipoEquipo.createMany([
      { nombre: '20 FOOT GENERAL PURPOSE', siglas: '20GP' },
      { nombre: '40 FOOT GENERAL PURPOSE', siglas: '40GP' },
      { nombre: '40 FOOT HIGH CUBE', siglas: '40HC' },
      { nombre: '20 FOOT REEFER', siglas: '20RF' },
      { nombre: '40 FOOT REEFER HIGH CUBE', siglas: '40RH' },
      { nombre: '20 FOOT OPEN TOP', siglas: '20OT' },
      { nombre: '40 FOOT OPEN TOP', siglas: '40OT' },
      { nombre: '20 FOOT FLAT RACK', siglas: '20FR' },
      { nombre: '40 FOOT FLAT RACK', siglas: '40FR' },
      { nombre: '45 FOOT HIGH CUBE', siglas: '45HC' },

      // --- LOS "NUEVOS" DEL EXCEL (Hapag Lloyd / 808) ---
      { nombre: '20 FOOT STANDARD', siglas: '20ST' }, // El Excel lo llama ST
      { nombre: '40 FOOT HIGH CUBE (HQ)', siglas: '40HQ' }, // El Excel lo llama HQ
    ])
  }
}