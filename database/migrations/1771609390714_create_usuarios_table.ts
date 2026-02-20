import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'usuarios'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id integer [pk, increment]
      table.string('nombre').notNullable() // nombre varchar
      table.string('correo').unique().notNullable() // correo varchar [unique]
      table.string('contrasena').notNullable() // contrasena varchar
      
      // Auditoría automática (recomendado)
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}