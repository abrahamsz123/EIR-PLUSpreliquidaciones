import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'contratos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('nombre_contrato').notNullable() // Ej: DHL/HAPA/BASE
      table.string('numero_contrato') // Ej: 808
      table.string('referencia')
      table.integer('dia_inicio').defaultTo(-1)
      table.boolean('hay_seguro').defaultTo(false)
      table.boolean('hay_deposito').defaultTo(false)
      table.boolean('hay_recovery_fee').defaultTo(false)
      table.string('calculo_demora')
      table.string('moneda').notNullable()
      
      // Vínculo a los gastos Administrativos/BL
      table.integer('grupo_gastos_id').unsigned().references('id').inTable('grupos_gastos').onDelete('SET NULL')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}