import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'preliquidaciones'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('usuario_id').unsigned().references('id').inTable('usuarios')
      table.decimal('sub_total', 15, 2).defaultTo(0)
      
      // COLUMNA CORREGIDA (SIN ACENTO)
      table.decimal('total_preliquidacion', 15, 2).defaultTo(0) 
      
      table.decimal('tasa_iva_usada', 5, 2).defaultTo(0.16)
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns('usuario_id', 'sub_total', 'total_preliquidacion', 'tasa_iva_usada')
    })
  }
}