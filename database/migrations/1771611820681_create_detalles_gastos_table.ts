import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'detalles_gastos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      
      // Relaciones (Foreign Keys) configuradas según tu diseño [null]
      table
        .integer('grupo_gastos_id')
        .unsigned()
        .references('id')
        .inTable('grupos_gastos')
        .nullable()
        .onDelete('SET NULL')

      table
        .integer('bl_house_id')
        .unsigned()
        .references('id')
        .inTable('bl_houses')
        .nullable()
        .onDelete('CASCADE')

      // Datos financieros
      table.string('concepto').notNullable() // concepto varchar
      table.decimal('monto', 15, 2).notNullable() // monto decimal (15 dígitos, 2 decimales)
      table.decimal('iva', 15, 2).defaultTo(0) // iva decimal
      table.string('periodicidad') // periodicidad varchar
      table.string('moneda') // moneda varchar (Ej: USD o BS)
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}