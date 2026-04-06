import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  public async up() {
    this.schema.alterTable('bl_houses', (table) => {
      table.integer('contrato_id').unsigned().references('id').inTable('contratos').after('condicion_pago').nullable()
    })
  }

  public async down() {
    this.schema.alterTable('bl_houses', (table) => {
      table.dropColumn('contrato_id')
    })
  }
}