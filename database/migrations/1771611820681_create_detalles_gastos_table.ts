import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'detalles_gastos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('grupo_gastos_id').unsigned().references('id').inTable('grupos_gastos').onDelete('CASCADE')
      
      table.string('concepto').notNullable()
      table.decimal('monto', 15, 2).notNullable()
      table.decimal('iva', 15, 2).defaultTo(0)
      table.string('periodicidad') 
      table.string('moneda')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}