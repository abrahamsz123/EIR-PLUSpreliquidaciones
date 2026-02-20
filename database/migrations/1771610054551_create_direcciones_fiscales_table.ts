import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'direcciones_fiscales'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary() // id [pk, increment]
      
      // Relación: Una dirección pertenece a una entidad
      table
        .integer('entidad_id')
        .unsigned()
        .references('id')
        .inTable('entidades')
        .onDelete('CASCADE') // Si se borra la entidad, se borra su dirección
      
      table.string('estado')
      table.string('ciudad')
      table.string('oficina')
      table.string('codigo_postal')
      table.text('direccion') // Usamos text para direcciones largas
      
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}