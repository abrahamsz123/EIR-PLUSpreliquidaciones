import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones_detalles_gastos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      
      table
        .integer('preliquidacion_id')
        .unsigned()
        .references('id')
        .inTable('preliquidaciones')
        .onDelete('CASCADE')

      table.string('concepto').notNullable()
      table.decimal('monto_original', 15, 2).notNullable() // Monto en la moneda origen
      table.decimal('monto_convertido', 15, 2).notNullable() // Monto tras aplicar tasa BCV
      table.decimal('iva_aplicado', 15, 2).defaultTo(0)
      table.string('tipo') // Ejemplo: Administrativo, Operativo
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}