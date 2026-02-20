import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'condiciones_bl'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]

      // Relaciones (Foreign Keys) - Permitiendo nulos según tu diseño
      table
        .integer('bl_master_id')
        .unsigned()
        .references('id')
        .inTable('bl_masters')
        .nullable()
        .onDelete('CASCADE')
        
      table
        .integer('bl_house_id')
        .unsigned()
        .references('id')
        .inTable('bl_houses')
        .nullable()
        .onDelete('CASCADE')

      table
        .integer('grupo_gastos_id')
        .unsigned()
        .references('id')
        .inTable('grupos_gastos')
        .notNullable()

      // Datos del Contrato y Condiciones
      table.string('nombre_contrato').notNullable() // nombre_contrato varchar
      table.string('numero_contrato').notNullable() // numero_contrato varchar
      table.string('referencia') // referencia varchar
      table.integer('dia_inicio').defaultTo(1) // dia_inicio integer
      
      // Flags de cargos (Booleanos)
      table.boolean('hay_seguro').defaultTo(false) // hay_seguro boolean
      table.boolean('hay_deposito').defaultTo(false) // hay_deposito boolean
      table.boolean('hay_recovery_fee').defaultTo(false) // hay_recovery_fee boolean
      
      // Lógica de cobro
      table.string('calculo_demora') // calculo_demora varchar
      table.string('moneda').notNullable() // moneda varchar
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}