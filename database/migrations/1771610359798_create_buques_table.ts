import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'buques'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('nombre').notNullable()
      table.string('tipo') // Tipo de buque
      
      // Relación con navieras
      table
        .integer('naviera_id')
        .unsigned()
        .references('id')
        .inTable('navieras')
        .onDelete('CASCADE')
      
      table.string('referencia')
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}