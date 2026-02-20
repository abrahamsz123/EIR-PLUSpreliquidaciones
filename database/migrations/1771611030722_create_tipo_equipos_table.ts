import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tipo_equipos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      table.string('nombre').notNullable() // nombre varchar (Ej: HIGH CUBE DE 40 PIES)
      table.string('siglas') // siglas varchar (Ej: HQ40)
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}