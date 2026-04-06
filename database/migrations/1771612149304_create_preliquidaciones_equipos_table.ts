import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones_equipos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      
      // Relaciones (Foreign Keys)
      table
        .integer('preliquidacion_id') // Usamos el nombre exacto de tu diseño
        .unsigned()
        .references('id')
        .inTable('preliquidaciones')
        .onDelete('CASCADE')

      table
        .integer('equipo_id')
        .unsigned()
        .references('id')
        .inTable('equipos')

      // Montos calculados para esta preliquidación
      table.decimal('monto_seguro', 15, 2).defaultTo(0)
      table.decimal('monto_demora', 15, 2).defaultTo(0)
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}