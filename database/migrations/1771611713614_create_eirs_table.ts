import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'eirs'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relación: Un EIR pertenece a un equipo específico
      table
        .integer('equipo_id')
        .unsigned()
        .references('id')
        .inTable('equipos')
        .onDelete('CASCADE')

      // Datos del EIR según tu diseño
      table.string('tipo') // tipo varchar (Ej: Entrada o Salida)
      table.string('codigo') // codigo varchar (Número del EIR)
      table.date('fecha') // fecha date
      table.boolean('solo_dem2').defaultTo(false) // solo_dem2 boolean
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}